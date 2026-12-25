import crypto from "crypto";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { signHmac } from "@/lib/security";
import type { AutomationEventName, AutomationEventPayload } from "./events";

function resolveTargetUrl(event: AutomationEventName): string {
  if (event === "course.published" && env.n8nBroadcastWebhookUrl) {
    return env.n8nBroadcastWebhookUrl;
  }
  return env.n8nWebhookUrl;
}

export async function dispatchAutomationEvent<T = Record<string, unknown>>(
  event: AutomationEventName,
  data: T,
  existingDeliveryId?: string
) {
  const targetUrl = resolveTargetUrl(event);
  const envelope: AutomationEventPayload<T> = {
    id: crypto.randomUUID(),
    event,
    timestamp: new Date().toISOString(),
    source: "learnflow-lms",
    data,
  };
  const bodyString = JSON.stringify(envelope);
  const signature = signHmac(bodyString, env.n8nWebhookSecret);

  if (!targetUrl) {
    if (existingDeliveryId) {
      return prisma.webhookDelivery.update({
        where: { id: existingDeliveryId },
        data: {
          status: "SKIPPED",
          attempts: { increment: 1 },
          errorMessage: "N8N_WEBHOOK_URL belum dikonfigurasi pada .env",
        },
      });
    }
    return prisma.webhookDelivery.create({
      data: {
        eventName: event,
        targetUrl: "(unconfigured)",
        status: "SKIPPED",
        payloadJson: bodyString,
        errorMessage: "N8N_WEBHOOK_URL belum dikonfigurasi pada .env",
      },
    });
  }

  let status: "DELIVERED" | "FAILED" = "FAILED";
  let httpStatus: number | null = null;
  let responseSnippet: string | null = null;
  let errorMessage: string | null = null;

  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-LearnFlow-Event": event,
        "X-LearnFlow-Signature": signature,
        "X-LearnFlow-Source": "learnflow-lms",
      },
      body: bodyString,
      signal: AbortSignal.timeout(4500),
    });

    httpStatus = res.status;
    const text = await res.text();
    responseSnippet = text.slice(0, 500);
    if (res.ok) {
      status = "DELIVERED";
    } else {
      errorMessage = `HTTP ${res.status}: ${responseSnippet || res.statusText}`;
    }
  } catch (err) {
    errorMessage =
      err instanceof Error
        ? err.message
        : "Tidak dapat terhubung ke endpoint n8n";
  }

  if (existingDeliveryId) {
    return prisma.webhookDelivery.update({
      where: { id: existingDeliveryId },
      data: {
        status,
        httpStatus,
        attempts: { increment: 1 },
        responseSnippet,
        errorMessage,
      },
    });
  }

  return prisma.webhookDelivery.create({
    data: {
      eventName: event,
      targetUrl,
      status,
      httpStatus,
      payloadJson: bodyString,
      responseSnippet,
      errorMessage,
    },
  });
}
