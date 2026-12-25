import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { simulateMockPayment } from "@/modules/payments/service";

const simulateSchema = z.object({
  orderCode: z.string().min(1),
  outcome: z.enum(["PAID", "FAILED", "EXPIRED"]),
  paymentMethod: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = await request.json();
    const input = simulateSchema.parse(body);
    const result = await simulateMockPayment({
      orderCode: input.orderCode,
      userId: user.id,
      outcome: input.outcome,
      paymentMethod: input.paymentMethod,
    });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
