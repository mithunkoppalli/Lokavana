import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify connection on startup (dev only)
if (process.env.NODE_ENV === "development") {
  transporter.verify((error) => {
    if (error) console.error("❌ Mailer connection failed:", error.message);
    else console.log("✅ Mailer ready");
  });
}

// --- Helper ---
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const FOOTER_HTML = `
  <tr>
    <td style="background-color:#1a3c2a; padding:24px 40px; text-align:center;">
      <p style="color:#c8dcc8; font-size:13px; margin:0 0 4px; font-weight:500;">
        🌿 Lokavana Riverside Farmstay
      </p>
      <p style="color:#ffffff80; font-size:11px; margin:0 0 4px;">
        K. Shettihalli, Srirangapatna, Karnataka 571807
      </p>
      <p style="color:#ffffff80; font-size:11px; margin:0 0 4px;">
        +91 78996 16501 · lokavana.in
      </p>
      <p style="color:#ffffff40; font-size:10px; margin:12px 0 0;">
        © ${new Date().getFullYear()} Lokavana. This is an automated email.
      </p>
    </td>
  </tr>
`;

function formatCurrency(amount?: number): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "—";
  }

  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(dateInput?: string | Date): string {
  if (!dateInput) {
    return "—";
  }

  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// --- Booking type expected by mailer functions ---
export interface BookingEmailData {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  checkin: string;
  checkout: string;
  guests: string;
  message?: string;
  roomType?: string;
  numberOfRooms?: number;
  totalAmount?: number;
  advanceAmount?: number;
  paymentOption?: string;
  status?: string;
}

export interface PaidBookingEmailData {
  bookingId: string;
  paymentId: string;
  paymentStatus: "Successful";
  paymentType: "advance" | "full";
  amountPaid: number;
  totalAmount: number;
  remainingAmount?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  checkInDate: string | Date;
  checkOutDate: string | Date;
  roomType: string;
  numberOfRooms: number;
  guests: number;
  timestamp: string;
}

/**
 * Notification email sent TO the admin/owner
 */
export async function sendAdminNotification(booking: BookingEmailData): Promise<void> {
  const refId = booking._id ? String(booking._id).slice(-8).toUpperCase() : "N/A";
  const checkinFmt = new Date(booking.checkin).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const checkoutFmt = new Date(booking.checkout).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const totalAmt = booking.totalAmount ? `₹${booking.totalAmount.toLocaleString("en-IN")}` : "—";
  const advAmt = booking.advanceAmount ? `₹${booking.advanceAmount.toLocaleString("en-IN")}` : "—";
  const payOpt = booking.paymentOption === "advance" ? "Advance 30%" : booking.paymentOption === "full" ? "Full Payment" : "—";

  const rows = [
    ["Ref ID", `#${refId}`],
    ["Full Name", escapeHtml(booking.name)],
    ["Email", `<a href="mailto:${escapeHtml(booking.email)}" style="color:#8b7355;">${escapeHtml(booking.email)}</a>`],
    ["Phone", escapeHtml(booking.phone)],
    ["Check-in", checkinFmt],
    ["Check-out", checkoutFmt],
    ["Guests", escapeHtml(booking.guests)],
    ["Room Type", booking.roomType ? escapeHtml(booking.roomType) : "—"],
    ["Rooms", booking.numberOfRooms ? String(booking.numberOfRooms) : "—"],
    ["Total Amount", totalAmt],
    ["Advance Amount", advAmt],
    ["Payment Option", payOpt],
  ];

  const tableRows = rows
    .map(
      ([label, val], i) =>
        `<tr>
          <td style="padding:12px 16px; ${i % 2 === 0 ? "background-color:#f8f5ef;" : ""} border-bottom:1px solid #e8dcc8; font-weight:600; color:#1a3c2a; width:150px; font-size:14px;">${label}</td>
          <td style="padding:12px 16px; ${i % 2 === 0 ? "background-color:#f8f5ef;" : ""} border-bottom:1px solid #e8dcc8; color:#2c2c2c; font-size:14px;">${val}</td>
        </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background-color:#faf6f0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf6f0;padding:40px 20px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
  <tr><td style="background:linear-gradient(135deg,#1a3c2a 0%,#2d5e3f 100%);padding:32px 40px;text-align:center;">
    <h1 style="color:#faf6f0;margin:0;font-size:24px;font-weight:600;letter-spacing:1px;">🌿 Lokavana — New Booking Enquiry</h1>
  </td></tr>
  <tr><td style="padding:40px;">
    <p style="color:#4a4a4a;font-size:15px;line-height:1.6;margin:0 0 24px;">A new booking inquiry has been received from the Lokavana website.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${tableRows}</table>
    ${booking.message ? `<div style="margin-top:20px;padding:16px;background:#f8f5ef;border-radius:8px;border:1px solid #e8dcc8;"><p style="margin:0 0 4px;font-weight:600;color:#1a3c2a;font-size:13px;">MESSAGE</p><p style="margin:0;color:#2c2c2c;font-size:14px;line-height:1.6;">${escapeHtml(booking.message).replace(/\n/g, "<br/>")}</p></div>` : ""}
    <p style="color:#8b7355;font-size:12px;margin:24px 0 0;text-align:center;">Submitted on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
  </td></tr>
  ${FOOTER_HTML}
</table>
</td></tr></table></body></html>`;

  await transporter.sendMail({
    from: `"Lokavana Resort" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    replyTo: booking.email.trim(),
    subject: `New Booking Enquiry — ${booking.name.trim()}`,
    html,
  });
}

/**
 * Confirmation email sent TO the guest
 */
export async function sendGuestConfirmation(booking: BookingEmailData): Promise<void> {
  const firstName = escapeHtml(booking.name.trim().split(" ")[0]);
  const refId = booking._id ? String(booking._id).slice(-8).toUpperCase() : "N/A";
  const checkinFmt = new Date(booking.checkin).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const checkoutFmt = new Date(booking.checkout).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const totalAmt = booking.totalAmount ? `₹${booking.totalAmount.toLocaleString("en-IN")}` : "As quoted";
  const payNow = booking.paymentOption === "advance" && booking.advanceAmount ? `₹${booking.advanceAmount.toLocaleString("en-IN")}` : totalAmt;
  const remaining = booking.paymentOption === "advance" && booking.totalAmount && booking.advanceAmount ? `₹${(booking.totalAmount - booking.advanceAmount).toLocaleString("en-IN")}` : "₹0";

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background-color:#faf6f0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf6f0;padding:40px 20px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
  <tr><td style="background:linear-gradient(135deg,#1a3c2a 0%,#2d5e3f 50%,#3a7d56 100%);padding:48px 40px;text-align:center;">
    <p style="font-size:48px;margin:0 0 8px;">🌿</p>
    <h1 style="color:#faf6f0;margin:0 0 8px;font-size:28px;font-weight:700;letter-spacing:2px;">LOKAVANA</h1>
    <p style="color:#c8dcc8;margin:0;font-size:13px;letter-spacing:3px;text-transform:uppercase;">Riverside Farmstay</p>
  </td></tr>
  <tr><td style="padding:40px 40px 0;">
    <h2 style="color:#1a3c2a;margin:0 0 16px;font-size:22px;font-weight:600;">Thank You, ${firstName}! 🎉</h2>
    <p style="color:#4a4a4a;font-size:15px;line-height:1.7;margin:0 0 8px;">Your booking enquiry has been received and our team will get back to you within <strong style="color:#1a3c2a;">24 hours</strong>.</p>
  </td></tr>
  <tr><td style="padding:20px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f5ef;border-radius:10px;border:1px solid #e8dcc8;overflow:hidden;">
      <tr><td style="background-color:#1a3c2a;padding:14px 20px;"><p style="color:#faf6f0;margin:0;font-size:14px;font-weight:600;letter-spacing:1px;">📋 BOOKING SUMMARY · Ref #${refId}</p></td></tr>
      <tr><td style="padding:20px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Check-in</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;">${checkinFmt}</td></tr>
          <tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr>
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Check-out</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;">${checkoutFmt}</td></tr>
          <tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr>
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Room</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;">${booking.roomType ? escapeHtml(booking.roomType) : "To be confirmed"}</td></tr>
          <tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr>
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Guests</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;">${escapeHtml(booking.guests)}</td></tr>
          <tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr>
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Total Amount</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;font-weight:700;">${totalAmt}</td></tr>
          <tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr>
          <tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Pay Now</td><td style="padding:8px 0;color:#1a3c2a;font-size:14px;text-align:right;font-weight:700;">${payNow}</td></tr>
          ${booking.paymentOption === "advance" ? `<tr><td colspan="2" style="border-bottom:1px dashed #e0d5c3;"></td></tr><tr><td style="padding:8px 0;color:#8b7355;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Balance at Check-in</td><td style="padding:8px 0;color:#2c2c2c;font-size:14px;text-align:right;">${remaining}</td></tr>` : ""}
        </table>
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:20px 40px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#f0ebe3 0%,#f8f5ef 100%);border-radius:10px;padding:20px;">
      <tr><td style="padding:0 20px;">
        <p style="color:#1a3c2a;margin:0 0 12px;font-size:14px;font-weight:600;">Need Assistance?</p>
        <p style="color:#4a4a4a;font-size:13px;line-height:1.6;margin:0;">
          📞 <a href="tel:+917899616501" style="color:#8b7355;text-decoration:none;font-weight:600;">+91 78996 16501</a><br/>
          ✉️ <a href="mailto:kaushaloff@gmail.com" style="color:#8b7355;text-decoration:none;font-weight:600;">kaushaloff@gmail.com</a><br/>
          🌐 <a href="https://lokavana.in" style="color:#8b7355;text-decoration:none;font-weight:600;">lokavana.in</a>
        </p>
      </td></tr>
    </table>
  </td></tr>
  ${FOOTER_HTML}
</table>
</td></tr></table></body></html>`;

  await transporter.sendMail({
    from: `"Lokavana Riverside Farmstay" <${process.env.SMTP_USER}>`,
    to: booking.email.trim(),
    subject: `Booking Confirmed — Lokavana Farmstay`,
    html,
  });
}

/**
 * Status update email sent TO the guest when admin confirms/cancels
 */
export async function sendStatusUpdate(booking: BookingEmailData): Promise<void> {
  const firstName = escapeHtml(booking.name.trim().split(" ")[0]);
  const status = booking.status || "updated";
  const isConfirmed = status.toLowerCase() === "confirmed";
  const statusColor = isConfirmed ? "#2d6a4f" : "#c0392b";
  const statusEmoji = isConfirmed ? "✅" : "❌";
  const statusMsg = isConfirmed
    ? "Great news! Your booking at Lokavana has been confirmed. We look forward to welcoming you."
    : "We regret to inform you that your booking has been cancelled. If you believe this is an error, please contact us immediately.";

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background-color:#faf6f0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#faf6f0;padding:40px 20px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
  <tr><td style="background:linear-gradient(135deg,#1a3c2a 0%,#2d5e3f 100%);padding:32px 40px;text-align:center;">
    <h1 style="color:#faf6f0;margin:0;font-size:24px;font-weight:600;letter-spacing:1px;">🌿 Lokavana — Booking Update</h1>
  </td></tr>
  <tr><td style="padding:40px;">
    <h2 style="color:#1a3c2a;margin:0 0 16px;font-size:22px;">Hello, ${firstName}!</h2>
    <div style="padding:16px 20px;border-radius:8px;background-color:${isConfirmed ? "#eaf5ee" : "#fdecea"};border:1px solid ${statusColor}30;margin-bottom:24px;">
      <p style="margin:0;font-size:16px;font-weight:700;color:${statusColor};">${statusEmoji} Your booking is ${status.toUpperCase()}</p>
    </div>
    <p style="color:#4a4a4a;font-size:15px;line-height:1.7;margin:0 0 24px;">${statusMsg}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#f0ebe3 0%,#f8f5ef 100%);border-radius:10px;padding:20px;">
      <tr><td style="padding:0 20px;">
        <p style="color:#1a3c2a;margin:0 0 12px;font-size:14px;font-weight:600;">Questions?</p>
        <p style="color:#4a4a4a;font-size:13px;line-height:1.6;margin:0;">
          📞 <a href="tel:+917899616501" style="color:#8b7355;text-decoration:none;font-weight:600;">+91 78996 16501</a><br/>
          ✉️ <a href="mailto:kaushaloff@gmail.com" style="color:#8b7355;text-decoration:none;font-weight:600;">kaushaloff@gmail.com</a>
        </p>
      </td></tr>
    </table>
  </td></tr>
  ${FOOTER_HTML}
</table>
</td></tr></table></body></html>`;

  await transporter.sendMail({
    from: `"Lokavana Riverside Farmstay" <${process.env.SMTP_USER}>`,
    to: booking.email.trim(),
    subject: `Your Lokavana Booking is ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    html,
  });
}

export async function sendBookingConfirmationEmail(booking: PaidBookingEmailData): Promise<void> {
  const firstName = escapeHtml(booking.customerName.trim().split(" ")[0] || booking.customerName.trim());
  const paymentTypeLabel = booking.paymentType === "advance" ? "30% Advance" : "Full Payment";
  const remainingAmount = booking.paymentType === "advance" ? formatCurrency(booking.remainingAmount) : "₹0";

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background-color:#0f241a;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(180deg,#0f241a 0%,#1a3c2a 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background-color:#f8f5ef;border-radius:16px;overflow:hidden;border:1px solid #c8a96a33;">
          <tr>
            <td style="background:linear-gradient(135deg,#1a3c2a 0%,#2d5e3f 50%,#8b7355 100%);padding:36px 28px;text-align:center;">
              <div style="font-size:44px;line-height:1;margin-bottom:10px;">🌿</div>
              <h1 style="margin:0;color:#faf6f0;font-size:28px;letter-spacing:1px;">Lokavana</h1>
              <p style="margin:8px 0 0;color:#f0e3c7;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Booking Confirmed</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 28px 8px;">
              <p style="margin:0 0 12px;color:#1a3c2a;font-size:18px;font-weight:700;">Dear ${firstName},</p>
              <p style="margin:0 0 18px;color:#2c2c2c;font-size:15px;line-height:1.7;">Your payment has been received successfully and your stay at Lokavana Farmstay is now confirmed. Below is your booking summary.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #e7dcc6;border-radius:12px;overflow:hidden;">
                <tr>
                  <td colspan="2" style="padding:16px 18px;background-color:#1a3c2a;color:#f8f5ef;font-size:14px;font-weight:700;letter-spacing:.5px;">Booking Summary</td>
                </tr>
                ${[
                  ["Booking ID", `#${escapeHtml(booking.bookingId)}`],
                  ["Payment Status", escapeHtml(booking.paymentStatus)],
                  ["Payment ID", escapeHtml(booking.paymentId)],
                  ["Check-in", formatDate(booking.checkInDate)],
                  ["Check-out", formatDate(booking.checkOutDate)],
                  ["Room Type", escapeHtml(booking.roomType)],
                  ["Number of Rooms", String(booking.numberOfRooms)],
                  ["Guests", String(booking.guests)],
                  ["Amount Paid", formatCurrency(booking.amountPaid)],
                  ["Payment Type", paymentTypeLabel],
                  ["Remaining Amount", remainingAmount],
                ]
                  .map(
                    ([label, value], index) => `
                    <tr>
                      <td style="padding:12px 18px;border-bottom:1px solid #efe4d2;background:${index % 2 === 0 ? "#faf6f0" : "#ffffff"};color:#1a3c2a;font-weight:700;font-size:13px;width:180px;">${label}</td>
                      <td style="padding:12px 18px;border-bottom:1px solid #efe4d2;background:${index % 2 === 0 ? "#faf6f0" : "#ffffff"};color:#2c2c2c;font-size:13px;">${value}</td>
                    </tr>`
                  )
                  .join("")}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#f0ebe3 0%,#f8f5ef 100%);border-radius:12px;border:1px solid #e7dcc6;">
                <tr>
                  <td style="padding:18px 20px;color:#1a3c2a;font-size:14px;line-height:1.7;">
                    <strong>Contact:</strong><br/>
                    Lokavana Riverside Farmstay<br/>
                    +91 78996 16501<br/>
                    lokavana.in
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 32px;color:#8b7355;font-size:13px;line-height:1.7;">
              Thank you for choosing Lokavana. We look forward to hosting you.
            </td>
          </tr>
          ${FOOTER_HTML}
        </table>
      </td>
    </tr>
  </table>
</body></html>`;

  await transporter.sendMail({
    from: `"Lokavana Farmstay" <${process.env.SMTP_USER}>`,
    to: booking.customerEmail.trim(),
    subject: "Booking Confirmed – Lokavana Farmstay",
    html,
  });
}

export async function sendAdminBookingNotification(booking: PaidBookingEmailData): Promise<void> {
  const timestampLabel = new Date(booking.timestamp).toLocaleString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background-color:#0f241a;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(180deg,#0f241a 0%,#1a3c2a 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background-color:#f8f5ef;border-radius:16px;overflow:hidden;border:1px solid #c8a96a33;">
          <tr>
            <td style="background:linear-gradient(135deg,#1a3c2a 0%,#2d5e3f 50%,#8b7355 100%);padding:28px;text-align:center;">
              <h1 style="margin:0;color:#faf6f0;font-size:26px;">New Paid Booking Received</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #e7dcc6;border-radius:12px;overflow:hidden;">
                ${[
                  ["Customer Name", escapeHtml(booking.customerName)],
                  ["Email", `<a href="mailto:${escapeHtml(booking.customerEmail)}" style="color:#8b7355;">${escapeHtml(booking.customerEmail)}</a>`],
                  ["Phone", escapeHtml(booking.customerPhone)],
                  ["Booking ID", `#${escapeHtml(booking.bookingId)}`],
                  ["Payment ID", escapeHtml(booking.paymentId)],
                  ["Amount Paid", formatCurrency(booking.amountPaid)],
                  ["Payment Type", booking.paymentType === "advance" ? "30% Advance" : "Full Payment"],
                  ["Stay Dates", `${formatDate(booking.checkInDate)} to ${formatDate(booking.checkOutDate)}`],
                  ["Guests", String(booking.guests)],
                  ["Room Details", `${escapeHtml(booking.roomType)} · ${booking.numberOfRooms} room(s)`],
                  ["Timestamp", timestampLabel],
                ]
                  .map(
                    ([label, value], index) => `
                    <tr>
                      <td style="padding:12px 18px;border-bottom:1px solid #efe4d2;background:${index % 2 === 0 ? "#faf6f0" : "#ffffff"};color:#1a3c2a;font-weight:700;font-size:13px;width:170px;">${label}</td>
                      <td style="padding:12px 18px;border-bottom:1px solid #efe4d2;background:${index % 2 === 0 ? "#faf6f0" : "#ffffff"};color:#2c2c2c;font-size:13px;">${value}</td>
                    </tr>`
                  )
                  .join("")}
              </table>
            </td>
          </tr>
          ${FOOTER_HTML}
        </table>
      </td>
    </tr>
  </table>
</body></html>`;

  await transporter.sendMail({
    from: `"Lokavana Farmstay" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: "New Paid Booking Received",
    html,
  });
}
