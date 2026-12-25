import { env } from "@/lib/env";
import { getExchangeRates } from "./exchange-rate";
import { getRecommendedBooks } from "./open-library";

export async function checkExternalIntegrations() {
  const [fx, books] = await Promise.all([
    getExchangeRates(),
    getRecommendedBooks("children education learning", 2),
  ]);

  let n8nReachable = false;
  let n8nStatusText = env.n8nWebhookUrl ? "Configured (offline / belum aktif)" : "Belum dikonfigurasi";

  if (env.n8nWebhookUrl) {
    try {
      const url = new URL(env.n8nWebhookUrl);
      const res = await fetch(`${url.origin}/healthz`, {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) {
        n8nReachable = true;
        n8nStatusText = "Online & siap menerima webhook";
      } else {
        n8nStatusText = `Endpoint merespons HTTP ${res.status}`;
      }
    } catch {
      n8nStatusText = "Tidak terjangkau (jalankan `docker compose up -d` untuk mengaktifkan n8n)";
    }
  }

  return {
    exchangeRate: {
      name: "Frankfurter Exchange Rate API",
      endpoint: `${env.exchangeRateApiUrl}/latest?from=IDR&to=USD,SGD,EUR`,
      status: fx.source,
      updatedAt: fx.updatedAt,
      sampleRates: fx.rates,
    },
    openLibrary: {
      name: "Open Library Search API",
      endpoint: `${env.openLibraryApiUrl}/search.json`,
      status: books.source,
      sampleCount: books.books.length,
    },
    paymentGateway: {
      name: env.paymentProvider === "doku" ? "DOKU Checkout Sandbox" : "Mock Sandbox Gateway",
      provider: env.paymentProvider,
      status:
        env.paymentProvider === "doku"
          ? env.dokuClientId && env.dokuSecretKey
            ? "SANDBOX_READY"
            : "MISSING_KEY"
          : "MOCK_READY",
      webhookEndpoint: `${env.appUrl}/api/payments/webhook`,
      clientIdHint: env.dokuClientId || "(belum diisi)",
    },
    googleOAuth: {
      name: "Google OAuth 2.0 SSO",
      configured: Boolean(env.googleClientId && env.googleClientSecret),
      callbackUrl: `${env.appUrl}/api/auth/google/callback`,
    },
    n8n: {
      name: "n8n Workflow Automation",
      endpoint: env.n8nWebhookUrl || "(belum diset)",
      broadcastEndpoint: env.n8nBroadcastWebhookUrl || "(belum diset)",
      reachable: n8nReachable,
      statusText: n8nStatusText,
      inboundCallback: `${env.appUrl}/api/webhooks/n8n`,
    },
  };
}
