import { NextRequest } from "next/server";
import nodemailer from "nodemailer";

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

/**
 * Notification email sent TO the resort owner/admin
 */
function buildOwnerNotificationHtml(body: ContactBody): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="margin:0; padding:0; background-color:#faf6f0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf6f0; padding:40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #1a3c2a 0%, #2d5e3f 100%); padding:32px 40px; text-align:center;">
                  <h1 style="color:#faf6f0; margin:0; font-size:24px; font-weight:600; letter-spacing:1px;">
                    🌿 Lokavana — New Booking Inquiry
                  </h1>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:40px;">
                  <p style="color:#4a4a4a; font-size:15px; line-height:1.6; margin:0 0 24px;">
                    You have received a new contact/booking inquiry from the Lokavana website.
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                    <tr>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; width:140px; font-size:14px;">Full Name</td>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${escapeHtml(body.name.trim())}</td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; font-size:14px;">Email</td>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">
                        <a href="mailto:${escapeHtml(body.email.trim())}" style="color:#8b7355;">${escapeHtml(body.email.trim())}</a>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; font-size:14px;">Phone</td>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${escapeHtml(body.phone.trim())}</td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; font-size:14px;">Check-in</td>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${escapeHtml(body.checkin)}</td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; font-size:14px;">Check-out</td>
                      <td style="padding:12px 16px; background-color:#f8f5ef; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${escapeHtml(body.checkout)}</td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; font-size:14px;">Guests</td>
                      <td style="padding:12px 16px; border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${escapeHtml(body.guests)}</td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px; background-color:#f8f5ef; font-weight:600; color:#1a3c2a; font-size:14px; vertical-align:top;">Message</td>
                      <td style="padding:12px 16px; background-color:#f8f5ef; color:#2c2c2c; font-size:14px; line-height:1.6;">${escapeHtml(body.message.trim()).replace(/\n/g, "<br/>")}</td>
                    </tr>
                  </table>
                  <p style="color:#8b7355; font-size:12px; margin:24px 0 0; text-align:center;">
                    Submitted on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color:#2c2c2c; padding:20px 40px; text-align:center;">
                  <p style="color:#faf6f070; font-size:11px; margin:0;">
                    © ${new Date().getFullYear()} Lokavana Riverside Farmstay. This is an automated email.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

/**
 * Thank-you / confirmation email sent TO the customer
 */
function buildCustomerConfirmationHtml(body: ContactBody): string {
  const firstName = escapeHtml(body.name.trim().split(" ")[0]);
  const checkinFormatted = new Date(body.checkin).toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const checkoutFormatted = new Date(body.checkout).toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="margin:0; padding:0; background-color:#faf6f0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf6f0; padding:40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08);">

              <!-- Header with gradient -->
              <tr>
                <td style="background: linear-gradient(135deg, #1a3c2a 0%, #2d5e3f 50%, #3a7d56 100%); padding:48px 40px; text-align:center;">
                  <p style="font-size:48px; margin:0 0 8px;">🌿</p>
                  <h1 style="color:#faf6f0; margin:0 0 8px; font-size:28px; font-weight:700; letter-spacing:2px;">
                    LOKAVANA
                  </h1>
                  <p style="color:#c8dcc8; margin:0; font-size:13px; letter-spacing:3px; text-transform:uppercase;">
                    Riverside Farmstay
                  </p>
                </td>
              </tr>

              <!-- Welcome message -->
              <tr>
                <td style="padding:40px 40px 0;">
                  <h2 style="color:#1a3c2a; margin:0 0 16px; font-size:22px; font-weight:600;">
                    Thank You, ${firstName}! 🎉
                  </h2>
                  <p style="color:#4a4a4a; font-size:15px; line-height:1.7; margin:0 0 8px;">
                    We&rsquo;re thrilled that you&rsquo;re considering Lokavana for your getaway! Your inquiry has been
                    received and our team is already looking into the details.
                  </p>
                  <p style="color:#4a4a4a; font-size:15px; line-height:1.7; margin:0 0 24px;">
                    We&rsquo;ll get back to you within <strong style="color:#1a3c2a;">24 hours</strong> with availability
                    and next steps. In the meantime, here&rsquo;s a summary of your inquiry:
                  </p>
                </td>
              </tr>

              <!-- Booking summary card -->
              <tr>
                <td style="padding:0 40px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f5ef; border-radius:10px; border:1px solid #e8dcc8; overflow:hidden;">
                    <tr>
                      <td style="background-color:#1a3c2a; padding:14px 20px;">
                        <p style="color:#faf6f0; margin:0; font-size:14px; font-weight:600; letter-spacing:1px;">
                          📋 YOUR INQUIRY SUMMARY
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:20px;">
                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding:8px 0; color:#8b7355; font-size:12px; text-transform:uppercase; letter-spacing:1px; font-weight:600;">Check-in</td>
                            <td style="padding:8px 0; color:#2c2c2c; font-size:14px; text-align:right;">${checkinFormatted}</td>
                          </tr>
                          <tr>
                            <td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td>
                          </tr>
                          <tr>
                            <td style="padding:8px 0; color:#8b7355; font-size:12px; text-transform:uppercase; letter-spacing:1px; font-weight:600;">Check-out</td>
                            <td style="padding:8px 0; color:#2c2c2c; font-size:14px; text-align:right;">${checkoutFormatted}</td>
                          </tr>
                          <tr>
                            <td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td>
                          </tr>
                          <tr>
                            <td style="padding:8px 0; color:#8b7355; font-size:12px; text-transform:uppercase; letter-spacing:1px; font-weight:600;">Guests</td>
                            <td style="padding:8px 0; color:#2c2c2c; font-size:14px; text-align:right;">${escapeHtml(body.guests)} guest${Number(body.guests) > 1 ? "s" : ""}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- What to expect section -->
              <tr>
                <td style="padding:32px 40px 0;">
                  <h3 style="color:#1a3c2a; margin:0 0 16px; font-size:16px; font-weight:600;">
                    What Happens Next?
                  </h3>
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding:8px 0; vertical-align:top; width:32px;">
                        <span style="display:inline-block; width:24px; height:24px; background-color:#2d5e3f; color:#fff; border-radius:50%; text-align:center; line-height:24px; font-size:12px; font-weight:700;">1</span>
                      </td>
                      <td style="padding:8px 0 8px 12px; color:#4a4a4a; font-size:14px; line-height:1.5;">
                        Our team reviews your inquiry and checks availability
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0; vertical-align:top; width:32px;">
                        <span style="display:inline-block; width:24px; height:24px; background-color:#2d5e3f; color:#fff; border-radius:50%; text-align:center; line-height:24px; font-size:12px; font-weight:700;">2</span>
                      </td>
                      <td style="padding:8px 0 8px 12px; color:#4a4a4a; font-size:14px; line-height:1.5;">
                        We&rsquo;ll reply with room options, pricing, and a personalized itinerary
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:8px 0; vertical-align:top; width:32px;">
                        <span style="display:inline-block; width:24px; height:24px; background-color:#2d5e3f; color:#fff; border-radius:50%; text-align:center; line-height:24px; font-size:12px; font-weight:700;">3</span>
                      </td>
                      <td style="padding:8px 0 8px 12px; color:#4a4a4a; font-size:14px; line-height:1.5;">
                        Confirm your booking and get ready for an unforgettable stay!
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Contact info -->
              <tr>
                <td style="padding:32px 40px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #f0ebe3 0%, #f8f5ef 100%); border-radius:10px; padding:20px;">
                    <tr>
                      <td style="padding:0 20px;">
                        <p style="color:#1a3c2a; margin:0 0 12px; font-size:14px; font-weight:600;">
                          Need Immediate Assistance?
                        </p>
                        <p style="color:#4a4a4a; font-size:13px; line-height:1.6; margin:0;">
                          📞 Call us at <a href="tel:+919876543210" style="color:#8b7355; text-decoration:none; font-weight:600;">+91 98765 43210</a><br/>
                          ✉️ Email us at <a href="mailto:hello@lokavana.com" style="color:#8b7355; text-decoration:none; font-weight:600;">hello@lokavana.com</a>
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color:#1a3c2a; padding:24px 40px; text-align:center;">
                  <p style="color:#c8dcc8; font-size:13px; margin:0 0 8px; font-weight:500;">
                    🌿 Lokavana Riverside Farmstay
                  </p>
                  <p style="color:#ffffff60; font-size:11px; margin:0 0 4px;">
                    Where nature meets tranquility
                  </p>
                  <p style="color:#ffffff40; font-size:10px; margin:12px 0 0;">
                    © ${new Date().getFullYear()} Lokavana. This is an automated confirmation — please do not reply directly to this email.
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactBody = await request.json();

    // 1. Validate Form Content
    const validationError = validateBody(body);
    if (validationError) {
      console.warn("❌ Validation failed:", validationError);
      return Response.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    // 2. Fetch Environment Variables
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;
    const receiverEmail = process.env.RECEIVER_EMAIL;

    // 3. Detailed Logging for Debugging
    console.log("-----------------------------------------");
    console.log("📬 New Contact Form Submission Received");
    console.log(`- From: ${body.name} (${body.email})`);
    
    const missingVars = [];
    if (!emailUser) missingVars.push("EMAIL_USER");
    if (!emailPass) missingVars.push("EMAIL_PASS");
    if (!receiverEmail) missingVars.push("RECEIVER_EMAIL");

    const hasPlaceholders = (
      (emailUser && (emailUser.includes("your_") || emailUser === "your_gmail@gmail.com")) ||
      (emailPass && (emailPass.includes("your_") || emailPass === "your_gmail_app_password")) ||
      (receiverEmail && (receiverEmail.includes("your_") || receiverEmail === "resort_owner@email.com"))
    );

    // 4. Configuration Check
    if (missingVars.length > 0 || hasPlaceholders) {
      const errorMsg = missingVars.length > 0 
        ? `Missing environment variables: ${missingVars.join(", ")}`
        : "Email credentials are still using placeholder values from .env.example.";
      
      console.error("❌ Configuration Error:", errorMsg);
      console.error("Please check your .env.local file and ensure real credentials are provided.");
      
      // STOP: Return error to UI so user knows it failed
      return Response.json(
        { 
          success: false, 
          error: "Email service is not configured. Please check terminal logs for details." 
        },
        { status: 500 }
      );
    }

    // 5. Send Emails
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });

      // Send both emails in parallel for performance
      console.log("⌛ Sending emails...");
      
      await Promise.all([
        // Notification to Owner
        transporter.sendMail({
          from: `"Lokavana Resort" <${emailUser}>`,
          to: receiverEmail,
          replyTo: body.email.trim(),
          subject: `New Booking Inquiry from ${body.name.trim()}`,
          html: buildOwnerNotificationHtml(body),
        }),
        // Confirmation to Customer
        transporter.sendMail({
          from: `"Lokavana Riverside Farmstay" <${emailUser}>`,
          to: body.email.trim(),
          subject: `Inquiry Received: Thank You, ${body.name.trim().split(" ")[0]}! 🌿`,
          html: buildCustomerConfirmationHtml(body),
        })
      ]);

      console.log("✅ All emails sent successfully.");
      console.log("-----------------------------------------");

      return Response.json(
        {
          success: true,
          message: "Thank you! Your inquiry and confirmation emails have been sent.",
        },
        { status: 200 }
      );

    } catch (emailErr: any) {
      console.error("❌ Nodemailer Error:", emailErr.message);
      
      // If authentication failed, give specific guidance
      if (emailErr.message.includes("Invalid login")) {
        console.error("💡 Hint: Ensure you are using a 16-character GMAIL APP PASSWORD, not your regular password.");
      }

      return Response.json(
        { 
          success: false, 
          error: "Failed to send email. Please try again later or contact support." 
        },
        { status: 500 }
      );
    }

  } catch (err) {
    console.error("💥 Critical API Error:", err);
    return Response.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}


