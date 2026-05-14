import { NextRequest, NextResponse } from "next/server";
import { getRazorpayInstance } from "@/lib/razorpay";

export const runtime = "nodejs";

interface CreateOrderRequestBody {
  amount: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderRequestBody;
    const amountInRupees = Number(body?.amount);

    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid amount." },
        { status: 400 }
      );
    }

    const amountInPaise = Math.round(amountInRupees * 100);
    const razorpay = getRazorpayInstance();

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `lokavana_${Date.now()}`,
      notes: {
        source: "lokavana_booking",
      },
    });

    return NextResponse.json(
      {
        success: true,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create Razorpay order." },
      { status: 500 }
    );
  }
}
