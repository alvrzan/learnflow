import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/errors";
import { getExchangeRates } from "@/modules/external-api/exchange-rate";

export async function GET() {
  try {
    const rates = await getExchangeRates();
    return NextResponse.json({ success: true, data: rates });
  } catch (error) {
    return handleApiError(error);
  }
}
