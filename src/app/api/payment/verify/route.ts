import { createHmac } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import {
  sendAdminBookingNotification,
  sendBookingConfirmationEmail,
  type PaidBookingEmailData,
} from "@/lib/email";

export const runtime = "nodejs";

interface BookingPayload {
  checkIn: string;
  checkOut: string;
  roomType: string;
  numberOfRooms: number;
  guests: number;
  name: string;
  email: string;
  phone: string;
  paymentOption: "advance" | "full";
}

interface VerifyRequestBody {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  bookingData: BookingPayload;
  totalAmount: number;
  amountPaid: number;
  nights: number;
}

interface VerifyResponseBody {
  success: boolean;
  bookingId?: string;
  warning?: string;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as VerifyRequestBody;
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      bookingData,
      totalAmount,
      amountPaid,
      nights,
    } = body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    if (!bookingData?.name || !bookingData?.email || !bookingData?.phone) {
      return NextResponse.json(
        { success: false, error: "Incomplete booking details." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay secret is not configured." },
        { status: 500 }
      );
    }

    const generatedSignature = createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    await dbConnect();

    const existingBooking = await Booking.findOne({ paymentId: razorpay_payment_id });
    if (existingBooking) {
      return NextResponse.json(
        { success: true, bookingId: String(existingBooking._id) },
        { status: 200 }
      );
    }

    const totalAmountNumber = Number(totalAmount);
    const amountPaidNumber = Number(amountPaid);

    if (
      !Number.isFinite(totalAmountNumber) ||
      totalAmountNumber <= 0 ||
      !Number.isFinite(amountPaidNumber) ||
      amountPaidNumber <= 0
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid amount values." },
        { status: 400 }
      );
    }

    const booking = await Booking.create({
      customerName: bookingData.name,
      customerEmail: bookingData.email,
      customerPhone: bookingData.phone,
      roomType: bookingData.roomType,
      numberOfRooms: bookingData.numberOfRooms,
      checkInDate: new Date(bookingData.checkIn),
      checkOutDate: new Date(bookingData.checkOut),
      numberOfGuests: bookingData.guests,
      totalAmount: totalAmountNumber,
      amountPaid: amountPaidNumber,
      paymentId: razorpay_payment_id,
      paymentStatus: "paid",
      paymentType: bookingData.paymentOption,
      bookingStatus: "confirmed",
      notes: `Razorpay order ${razorpay_order_id}, Nights: ${nights}`,
    });

    const paidBookingData: PaidBookingEmailData = {
      bookingId: String(booking._id),
      paymentId: razorpay_payment_id,
      paymentStatus: "Successful",
      paymentType: bookingData.paymentOption,
      amountPaid: amountPaidNumber,
      totalAmount: totalAmountNumber,
      remainingAmount:
        bookingData.paymentOption === "advance" ? Math.max(totalAmountNumber - amountPaidNumber, 0) : 0,
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      customerPhone: booking.customerPhone,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      roomType: booking.roomType,
      numberOfRooms: booking.numberOfRooms,
      guests: booking.numberOfGuests,
      timestamp: booking.createdAt.toISOString(),
    };

    let warningMessage: string | undefined;

    try {
      await sendBookingConfirmationEmail(paidBookingData);
    } catch (customerEmailError) {
      console.error("Customer confirmation email failed:", customerEmailError);
      warningMessage = "Booking successful, but confirmation email could not be sent";
    }

    try {
      await sendAdminBookingNotification(paidBookingData);
    } catch (adminEmailError) {
      console.error("Admin booking notification failed:", adminEmailError);
      warningMessage = warningMessage ?? "Booking successful, but confirmation email could not be sent";
    }

    const responseBody: VerifyResponseBody = {
      success: true,
      bookingId: String(booking._id),
      ...(warningMessage ? { warning: warningMessage } : {}),
    };

    return NextResponse.json(responseBody, { status: 201 });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { success: false, error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
