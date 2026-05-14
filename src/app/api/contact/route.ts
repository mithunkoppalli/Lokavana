import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Contact as ContactModel } from "@/models/Contact";
import { sendAdminNotification, sendGuestConfirmation, type BookingEmailData } from "@/lib/mailer";

interface ContactBody {
  name: string;
  email: string;
  phone: string;
  checkin: string;
  checkout: string;
  guests: string;
  message: string;
}

function validateBody(body: ContactBody): string | null {
  if (!body.name || typeof body.name !== "string" || body.name.trim().length < 2) {
    return "Name is required and must be at least 2 characters.";
  }
  if (
    !body.email ||
    typeof body.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)
  ) {
    return "A valid email is required.";
  }
  if (
    !body.phone ||
    typeof body.phone !== "string" ||
    !/^[\d\s+\-()]{7,15}$/.test(body.phone)
  ) {
    return "A valid phone number is required.";
  }
  if (!body.checkin || typeof body.checkin !== "string") {
    return "Check-in date is required.";
  }
  if (!body.checkout || typeof body.checkout !== "string") {
    return "Check-out date is required.";
  }
  if (!body.guests || isNaN(Number(body.guests)) || Number(body.guests) < 1) {
    return "Number of guests is required.";
  }
  if (
    !body.message ||
    typeof body.message !== "string" ||
    body.message.trim().length < 10
  ) {
    return "Message is required and must be at least 10 characters.";
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactBody = await request.json();

    // 1. Validate
    const validationError = validateBody(body);
    if (validationError) {
      console.warn("❌ Validation failed:", validationError);
      return Response.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    // 2. Check SMTP config
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.ADMIN_EMAIL) {
      console.error("❌ Missing SMTP_USER, SMTP_PASS, or ADMIN_EMAIL in .env.local");
      return Response.json(
        { success: false, error: "Email service is not configured." },
        { status: 500 }
      );
    }

    console.log("-----------------------------------------");
    console.log("📬 New Contact Form Submission Received");
    console.log(`- From: ${body.name} (${body.email})`);

    // 3. Save to MongoDB first
    let savedContact: any = null;
    try {
      await dbConnect();
      const newContact = new ContactModel({
        name: body.name.trim(),
        email: body.email.trim(),
        phone: body.phone.trim(),
        checkin: body.checkin,
        checkout: body.checkout,
        guests: body.guests,
        message: body.message.trim(),
      });
      savedContact = await newContact.save();
      console.log("✅ Contact saved to MongoDB successfully.");
    } catch (dbErr: any) {
      console.error("❌ MongoDB Save Error:", dbErr.message);
      // Continue — we still want to send emails even if DB fails
    }

    // 4. Send emails (separate try/catch — never crashes the API)
    const bookingData: BookingEmailData = {
      _id: savedContact?._id ? String(savedContact._id) : undefined,
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone.trim(),
      checkin: body.checkin,
      checkout: body.checkout,
      guests: body.guests,
      message: body.message.trim(),
    };

    try {
      console.log("⌛ Sending emails...");
      await sendAdminNotification(bookingData);
      await sendGuestConfirmation(bookingData);
      console.log("✅ All emails sent successfully.");
    } catch (emailErr: any) {
      console.error("Email failed (booking still saved):", emailErr.message);
      if (emailErr.message.includes("Invalid login")) {
        console.error("💡 Hint: Ensure you are using a 16-character GMAIL APP PASSWORD.");
      }
    }

    console.log("-----------------------------------------");

    return Response.json(
      {
        success: true,
        message: "Thank you! Your inquiry has been received.",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("💥 Critical API Error:", err);
    return Response.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
