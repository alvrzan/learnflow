import { env } from "@/lib/env";
import { generateCode, signHmac, verifyHmac } from "@/lib/security";
import type {
  CreateChargeInput,
  CreateChargeResult,
  PaymentGatewayProvider,
} from "../types";

export class MockSandboxGateway implements PaymentGatewayProvider {
  readonly name = "mock" as const;

  async createCharge(input: CreateChargeInput): Promise<CreateChargeResult> {
    const externalRef = generateCode("MOCK-TX");
    const checkoutUrl = `${env.appUrl}/checkout/${input.orderCode}`;

    return {
      provider: "mock",
      externalRef,
      checkoutUrl,
      rawPayload: {
        gateway: "LearnFlow Mock Sandbox Gateway",
        orderCode: input.orderCode,
        amountIdr: input.amountIdr,
        paymentMethod: input.paymentMethod,
        externalRef,
      },
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    return verifyHmac(rawBody, signature, env.paymentWebhookSecret);
  }

  signMockWebhook(rawBody: string): string {
    return signHmac(rawBody, env.paymentWebhookSecret);
  }
}
