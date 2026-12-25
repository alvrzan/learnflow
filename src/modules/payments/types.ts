export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export interface CreateChargeInput {
  orderCode: string;
  amountIdr: number;
  currency: string;
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  courseTitle: string;
}

export interface CreateChargeResult {
  provider: "doku" | "mock";
  externalRef: string;
  checkoutUrl: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentWebhookPayload {
  orderCode: string;
  status: Exclude<PaymentStatus, "PENDING">;
  externalRef: string;
  paymentMethod?: string;
  paidAt?: string;
}

export interface PaymentGatewayProvider {
  readonly name: "doku" | "mock";
  createCharge(input: CreateChargeInput): Promise<CreateChargeResult>;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
  signMockWebhook(rawBody: string): string;
}
