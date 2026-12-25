import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth";
import { handleApiError } from "@/lib/errors";
import { createOrderForCourse } from "@/modules/payments/service";

const createOrderSchema = z.object({
  courseId: z.string().min(1),
  currency: z.enum(["IDR", "USD", "SGD", "EUR"]).optional(),
  paymentMethod: z
    .enum([
      "DOKU_CHECKOUT",
      "QRIS",
      "VA_BCA",
      "VA_MANDIRI",
      "EWALLET_GOPAY",
      "CREDIT_CARD",
    ])
    .optional(),
});

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = await request.json();
    const input = createOrderSchema.parse(body);
    const result = await createOrderForCourse({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      courseId: input.courseId,
      currency: input.currency,
      paymentMethod: input.paymentMethod,
    });
    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
