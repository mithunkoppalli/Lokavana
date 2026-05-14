"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import LuxuryDatePicker from "@/components/LuxuryDatePicker";
import toast from "react-hot-toast";

// --- Types ---
type Step = 1 | 2 | 3 | 4;

type RoomType = "Deluxe Room" | "Excel Room" | "Entire Farmstay";

interface BookingState {
  checkIn: string;
  checkOut: string;
  roomType: RoomType | null;
  numberOfRooms: number;
  guests: number;
  name: string;
  email: string;
  phone: string;
  agreedToTerms: boolean;
  paymentOption: "advance" | "full" | null;
}

interface RazorpayOrderResponse {
  success: boolean;
  order_id: string;
  amount: number;
  currency: string;
  error?: string;
}

interface RazorpayVerifyResponse {
  success: boolean;
  bookingId?: string;
  warning?: string;
  error?: string;
}

interface RazorpayPaymentSuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayPaymentSuccess) => Promise<void>;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, callback: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

// --- Pricing Data ---
const ROOMS: Record<
  RoomType,
  { name: RoomType; image: string; desc: string; weekdayPrice: number; weekendPrice: number; maxRooms: number }
> = {
  "Deluxe Room": {
    name: "Deluxe Room",
    image: "/images/IMG_4119.webp",
    desc: "Private room with stunning nature views.",
    weekdayPrice: 4200,
    weekendPrice: 4200,
    maxRooms: 4,
  },
  "Excel Room": {
    name: "Excel Room",
    image: "/images/IMG_4217.webp",
    desc: "Shared accommodation for groups.",
    weekdayPrice: 6200,
    weekendPrice: 6200,
    maxRooms: 1,
  },
  "Entire Farmstay": {
    name: "Entire Farmstay",
    image: "/images/IMG_4160.webp",
    desc: "Exclusive access to the entire property.",
    weekdayPrice: 20000,
    weekendPrice: 22500,
    maxRooms: 1,
  },
};

// --- Helpers ---
const isWeekend = (dateString: string) => {
  const day = new Date(dateString).getDay();
  return day === 5 || day === 6; // Friday or Saturday night
};

const getDatesInRange = (startDate: string, endDate: string) => {
  const dates = [];
  let currentDate = new Date(startDate);
  const end = new Date(endDate);
  while (currentDate < end) {
    dates.push(new Date(currentDate).toISOString().split("T")[0]);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
};

const loadRazorpayScript = () => {
  return new Promise<boolean>((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function BookingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentStatusMessage, setPaymentStatusMessage] = useState("");

  const [bookingData, setBookingData] = useState<BookingState>({
    checkIn: "",
    checkOut: "",
    roomType: null,
    numberOfRooms: 1,
    guests: 1,
    name: "",
    email: "",
    phone: "",
    agreedToTerms: false,
    paymentOption: null,
  });

  const updateData = (updates: Partial<BookingState>) => {
    setBookingData((prev) => ({ ...prev, ...updates }));
  };

  const today = new Date().toISOString().split("T")[0];
  const minCheckOut = bookingData.checkIn
    ? new Date(new Date(bookingData.checkIn).getTime() + 86400000).toISOString().split("T")[0]
    : today;

  // --- Calculations ---
  const { nights, weekdayNights, weekendNights, isDatesValid } = useMemo(() => {
    if (!bookingData.checkIn || !bookingData.checkOut)
      return { nights: 0, weekdayNights: 0, weekendNights: 0, isDatesValid: false };

    const start = new Date(bookingData.checkIn);
    const end = new Date(bookingData.checkOut);

    if (end <= start) {
      return { nights: 0, weekdayNights: 0, weekendNights: 0, isDatesValid: false };
    }

    const dates = getDatesInRange(bookingData.checkIn, bookingData.checkOut);
    const nightsCount = dates.length;
    let weekendCount = 0;
    let weekdayCount = 0;

    dates.forEach((date) => {
      if (isWeekend(date)) weekendCount++;
      else weekdayCount++;
    });

    return { nights: nightsCount, weekdayNights: weekdayCount, weekendNights: weekendCount, isDatesValid: true };
  }, [bookingData.checkIn, bookingData.checkOut]);

  const { totalPrice, weekdayTotal, weekendTotal } = useMemo(() => {
    if (!bookingData.roomType || !isDatesValid) return { totalPrice: 0, weekdayTotal: 0, weekendTotal: 0 };
    const room = ROOMS[bookingData.roomType];
    const wdayTotal = room.weekdayPrice * weekdayNights * bookingData.numberOfRooms;
    const wendTotal = room.weekendPrice * weekendNights * bookingData.numberOfRooms;
    return {
      weekdayTotal: wdayTotal,
      weekendTotal: wendTotal,
      totalPrice: wdayTotal + wendTotal,
    };
  }, [bookingData.roomType, isDatesValid, weekdayNights, weekendNights, bookingData.numberOfRooms]);


  // --- Submit Handler ---
  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const advanceAmount = Math.round(totalPrice * 0.3);
    const paymentAmount = bookingData.paymentOption === "advance" ? advanceAmount : totalPrice;

    try {
      const isRazorpayLoaded = await loadRazorpayScript();
      if (!isRazorpayLoaded) {
        throw new Error("Razorpay SDK failed to load.");
      }

      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: paymentAmount }),
      });

      const orderData = (await orderRes.json()) as RazorpayOrderResponse;
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || "Unable to initiate payment.");
      }

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error("Payment key is not configured.");
      }

      const options: RazorpayOptions = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Lokavana",
        description: "Farmstay Booking",
        order_id: orderData.order_id,
        prefill: {
          name: bookingData.name,
          email: bookingData.email,
          contact: bookingData.phone,
        },
        theme: {
          color: "#A88E52",
        },
        handler: async (response: RazorpayPaymentSuccess) => {
          try {
            setPaymentStatusMessage("Payment successful. Sending confirmation...");
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                bookingData,
                totalAmount: totalPrice,
                amountPaid: paymentAmount,
                nights,
              }),
            });

            const verifyData = (await verifyRes.json()) as RazorpayVerifyResponse;

            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            if (verifyData.warning) {
              toast(verifyData.warning, { icon: "⚠️" });
            } else {
              toast.success("Payment successful! Booking confirmed.");
            }

            setPaymentStatusMessage("Booking confirmed. Redirecting...");
            setTimeout(() => router.push("/booking-success"), 700);
          } catch (verificationError) {
            const errorMessage =
              verificationError instanceof Error
                ? verificationError.message
                : "Payment failed. Try again.";
            setErrorMsg(errorMessage);
            setPaymentStatusMessage("");
            toast.error("Payment failed. Try again.");
          } finally {
            setIsSubmitting(false);
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        const failedMessage = response?.error?.description || "Payment failed. Try again.";
        setErrorMsg(failedMessage);
        setPaymentStatusMessage("");
        toast.error("Payment failed. Try again.");
        setIsSubmitting(false);
      });
      razorpay.open();
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMsg(message);
      setPaymentStatusMessage("");
      toast.error("Payment failed. Try again.");
      setIsSubmitting(false);
    }
  };

  // --- Render Steps ---
  const renderStep1 = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl md:text-3xl font-medium text-cream mb-6">Select Dates</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <LuxuryDatePicker
          label="Check-in Date"
          value={bookingData.checkIn}
          minDate={today}
          onChange={(newCheckIn) => {
            updateData({ checkIn: newCheckIn });
            if (bookingData.checkOut && new Date(bookingData.checkOut) <= new Date(newCheckIn)) {
              updateData({ checkOut: "" });
            }
          }}
          placeholder="DD-MM-YYYY"
          position="left"
        />
        <LuxuryDatePicker
          label="Check-out Date"
          value={bookingData.checkOut}
          minDate={minCheckOut}
          disabled={!bookingData.checkIn}
          onChange={(newCheckOut) => updateData({ checkOut: newCheckOut })}
          placeholder="DD-MM-YYYY"
          position="right"
        />
      </div>

      {isDatesValid && (
        <div className="bg-primary/60 p-4 rounded-xl border border-cream/20 flex justify-between items-center mb-8">
          <span className="text-cream/70">Total Nights</span>
          <span className="font-bold text-cream text-lg">{nights} Nights</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => setStep(2)}
          disabled={!isDatesValid}
          className="btn-accent disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Step
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl md:text-3xl font-medium text-cream mb-6">Select Room Type</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {(Object.keys(ROOMS) as RoomType[]).map((type) => {
          const room = ROOMS[type];
          const isSelected = bookingData.roomType === type;
          return (
            <div
              key={type}
              onClick={() => {
                updateData({ roomType: type, numberOfRooms: 1 });
              }}
              className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all ${isSelected ? "border-accent shadow-lg shadow-accent/20 scale-[1.02]" : "border-cream/20 hover:border-accent/50"
                }`}
            >
              <div className="relative h-48 w-full">
                <Image src={room.image} alt={room.name} fill className="object-cover" />
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-accent text-white p-1 rounded-full">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="p-4 bg-primary/80">
                <h3 className="font-medium text-lg text-cream mb-1">{room.name}</h3>
                <p className="text-sm text-cream/70 mb-3">{room.desc}</p>
                <div className="space-y-1 text-sm text-cream/90">
                  {room.weekdayPrice === room.weekendPrice ? (
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold">₹{room.weekdayPrice.toLocaleString()} / night</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span>Weekday:</span>
                        <span className="font-semibold">₹{room.weekdayPrice.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Weekend:</span>
                        <span className="font-semibold">₹{room.weekendPrice.toLocaleString()}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-accent-light bg-accent/10 p-2 rounded-md">
                  <span>🍳</span>
                  <span>Breakfast is Complementary</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between">
        <button onClick={() => setStep(1)} className="px-6 py-3 text-cream/80 hover:text-accent transition-colors">
          Back
        </button>
        <button
          onClick={() => setStep(3)}
          disabled={!bookingData.roomType}
          className="btn-accent disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next Step
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const room = bookingData.roomType ? ROOMS[bookingData.roomType] : null;

    return (
      <div className="animate-fade-in">
        <h2 className="text-2xl md:text-3xl font-medium text-cream mb-6">Booking Details</h2>

        {room && (
          <div className="bg-primary/40 p-6 rounded-xl shadow-sm border border-cream/20 mb-8">
            <h3 className="text-xl text-cream font-medium mb-6 border-b border-cream/20 pb-4">Configure your stay</h3>

            <div className="space-y-6">
              {room.maxRooms > 1 && (
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-cream/90 font-medium text-base">Number of Rooms</label>
                    <span className="text-sm text-cream/70">Max {room.maxRooms} rooms</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => updateData({ numberOfRooms: Math.max(1, bookingData.numberOfRooms - 1) })}
                      className="w-10 h-10 rounded-full border border-cream/30 flex items-center justify-center text-cream hover:bg-primary-light transition-colors"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium text-lg text-cream">{bookingData.numberOfRooms}</span>
                    <button
                      onClick={() => updateData({ numberOfRooms: Math.min(room.maxRooms, bookingData.numberOfRooms + 1) })}
                      className="w-10 h-10 rounded-full border border-cream/30 flex items-center justify-center text-cream hover:bg-primary-light transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-cream/90 font-medium text-base">Number of Guests</label>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => updateData({ guests: Math.max(1, bookingData.guests - 1) })}
                    className="w-10 h-10 rounded-full border border-cream/30 flex items-center justify-center text-cream hover:bg-primary-light transition-colors"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium text-lg text-cream">{bookingData.guests}</span>
                  <button
                    onClick={() => updateData({ guests: bookingData.guests + 1 })}
                    className="w-10 h-10 rounded-full border border-cream/30 flex items-center justify-center text-cream hover:bg-primary-light transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="mt-8 bg-primary/60 p-5 rounded-xl border border-cream/10">
              <h4 className="font-medium text-cream mb-4 uppercase tracking-wide text-xs">Price Summary</h4>
              <div className="space-y-2 text-sm text-cream/90">
                {room.weekdayPrice === room.weekendPrice ? (
                  <div className="flex justify-between">
                    <span>Nights ({nights} × ₹{room.weekdayPrice.toLocaleString()})</span>
                    <span>₹{(nights * room.weekdayPrice).toLocaleString()}</span>
                  </div>
                ) : (
                  <>
                    {weekdayNights > 0 && (
                      <div className="flex justify-between">
                        <span>Weekday Nights ({weekdayNights} × ₹{room.weekdayPrice.toLocaleString()})</span>
                        <span>₹{weekdayTotal.toLocaleString()}</span>
                      </div>
                    )}
                    {weekendNights > 0 && (
                      <div className="flex justify-between">
                        <span>Weekend Nights ({weekendNights} × ₹{room.weekendPrice.toLocaleString()})</span>
                        <span>₹{weekendTotal.toLocaleString()}</span>
                      </div>
                    )}
                  </>
                )}
                {bookingData.numberOfRooms > 1 && (
                  <div className="flex justify-between text-accent-light font-medium mt-2">
                    <span>Total for {bookingData.numberOfRooms} rooms</span>
                    <span></span>
                  </div>
                )}
                <div className="pt-3 border-t border-cream/20 mt-3 flex justify-between items-center">
                  <span className="font-bold text-lg text-cream">Total Price</span>
                  <span className="font-bold text-xl text-accent-light">₹{totalPrice.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-cream/20 flex items-center gap-2 text-sm text-accent-light font-medium">
                <span>🍳</span>
                <span>Includes Complementary Breakfast for all guests</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between">
          <button onClick={() => setStep(2)} className="px-6 py-3 text-cream/80 hover:text-accent transition-colors">
            Back
          </button>
          <button onClick={() => setStep(4)} className="btn-accent">
            Next Step
          </button>
        </div>
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="animate-fade-in">
      <h2 className="text-2xl md:text-3xl font-medium text-cream mb-6">Confirm Your Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={bookingData.name}
            onChange={(e) => updateData({ name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-cream/20 focus:outline-none focus:ring-2 focus:ring-accent/50 bg-primary text-cream placeholder-cream/50"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={bookingData.email}
            onChange={(e) => updateData({ email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-cream/20 focus:outline-none focus:ring-2 focus:ring-accent/50 bg-primary text-cream placeholder-cream/50"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={bookingData.phone}
            onChange={(e) => updateData({ phone: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-cream/20 focus:outline-none focus:ring-2 focus:ring-accent/50 bg-primary text-cream placeholder-cream/50"
          />
        </div>

        <div className="bg-primary/40 p-6 rounded-xl shadow-sm border border-cream/20">
          <h3 className="text-lg text-cream font-medium mb-4 pb-3 border-b border-cream/20">Final Summary</h3>
          <div className="space-y-3 text-sm text-cream/90">
            <div className="flex justify-between">
              <span className="text-cream/70">Dates:</span>
              <span className="font-medium text-cream">{new Date(bookingData.checkIn).toLocaleDateString()} - {new Date(bookingData.checkOut).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cream/70">Room Type:</span>
              <span className="font-medium text-cream">{bookingData.roomType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cream/70">Rooms & Guests:</span>
              <span className="font-medium text-cream">{bookingData.numberOfRooms} Room(s), {bookingData.guests} Guest(s)</span>
            </div>
            <div className="pt-3 border-t border-cream/20 mt-3 flex justify-between items-center">
              <span className="font-bold text-cream">Total Payable:</span>
              <span className="font-bold text-lg text-accent-light">₹{totalPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg text-cream font-medium mb-4">Select Payment Option</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => updateData({ paymentOption: "advance" })}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${bookingData.paymentOption === "advance" ? "border-accent bg-accent/10" : "border-cream/20 hover:border-accent/50 bg-primary/40"
              }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-cream">Pay 30% now</span>
              {bookingData.paymentOption === "advance" && <span className="text-accent-light">✅</span>}
            </div>
            <p className="text-sm text-cream/70">
              Advance Payment — ₹{(totalPrice * 0.3).toLocaleString()} to confirm your booking. Remaining ₹{(totalPrice * 0.7).toLocaleString()} due at check-in.
            </p>
          </div>
          <div
            onClick={() => updateData({ paymentOption: "full" })}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${bookingData.paymentOption === "full" ? "border-accent bg-accent/10" : "border-cream/20 hover:border-accent/50 bg-primary/40"
              }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-cream">Pay 100% now</span>
              {bookingData.paymentOption === "full" && <span className="text-accent-light">✅</span>}
            </div>
            <p className="text-sm text-cream/70">
              Full Payment — Pay ₹{totalPrice.toLocaleString()} upfront and arrive worry-free.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-900/40 text-red-200 rounded-xl border border-red-500/30 text-sm">
          {errorMsg}
        </div>
      )}

      {paymentStatusMessage && !errorMsg && (
        <div className="mb-6 p-4 bg-accent/10 text-accent-light rounded-xl border border-accent/30 text-sm">
          {paymentStatusMessage}
        </div>
      )}

      <div className="mb-8 flex items-start gap-3">
        <input
          type="checkbox"
          id="terms"
          checked={bookingData.agreedToTerms}
          onChange={(e) => updateData({ agreedToTerms: e.target.checked })}
          className="mt-1 accent-accent"
        />
        <label htmlFor="terms" className="text-sm text-cream/70 leading-relaxed cursor-pointer">
          I agree to the Terms & Conditions and Cancellation Policy. I understand that my booking request will be confirmed by the property via email.
        </label>
      </div>

      <div className="flex justify-between">
        <button onClick={() => setStep(3)} disabled={isSubmitting} className="px-6 py-3 text-cream/80 hover:text-accent transition-colors disabled:opacity-50">
          Back
        </button>
        <button
          onClick={handleConfirm}
          disabled={!bookingData.agreedToTerms || !bookingData.name || !bookingData.email || !bookingData.phone || !bookingData.paymentOption || isSubmitting}
          className="btn-accent disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Processing..." : "Confirm Booking"}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-primary-dark pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-5 md:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary border border-cream/20 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-light animate-pulse" />
            <span className="text-cream/90 text-[10px] font-medium tracking-[0.2em] uppercase">
              Reservations
            </span>
          </div>
          <h1 className="heading-xl text-cream text-4xl md:text-5xl mb-4">Book Your Stay</h1>
          <p className="text-cream/70 tracking-wide uppercase text-sm">Experience the serenity of Lokavana</p>
        </div>

        {/* Steps Indicator */}
        <div className="flex justify-between items-center mb-12 relative max-w-2xl mx-auto">
          <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-cream/20 -z-10 -translate-y-1/2" />
          <div className="absolute top-1/2 left-0 h-[2px] bg-accent -z-10 -translate-y-1/2 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }} />

          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors ${step >= s ? "bg-accent text-white" : "bg-primary border-2 border-cream/20 text-cream/50"
                }`}
            >
              {s}
            </div>
          ))}
        </div>

        {/* Form Container */}
        <div className="bg-primary/80 rounded-2xl shadow-2xl border border-cream/10 p-6 md:p-10">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </div>

      </div>
    </main>
  );
}
