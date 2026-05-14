import Link from "next/link";

export default function BookingSuccessPage() {
  return (
    <main className="min-h-screen bg-primary-dark pt-32 pb-24">
      <div className="max-w-3xl mx-auto px-5 md:px-8">
        <div className="bg-primary/80 rounded-2xl shadow-2xl border border-cream/10 p-8 md:p-12 text-center">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6 text-accent-light border border-accent/30">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="heading-xl text-cream text-3xl md:text-4xl mb-4">Booking Confirmed</h1>
          <p className="text-cream/80 max-w-xl mx-auto mb-8">
            Your payment was successful and your booking has been saved. We will share your stay details on email and phone shortly.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/booking" className="btn-accent text-center">
              Book Another Stay
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl border border-cream/30 text-cream/90 hover:border-accent hover:text-accent-light transition-colors text-center"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
