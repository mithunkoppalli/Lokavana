"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";

interface FormData {
  name: string;
  email: string;
  phone: string;
  checkin: string;
  checkout: string;
  guests: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  checkin?: string;
  checkout?: string;
  guests?: string;
  message?: string;
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    checkin: "",
    checkout: "",
    guests: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("visible");
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[\d\s+\-()]{7,15}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (!formData.checkin) {
      newErrors.checkin = "Check-in date is required";
    }

    if (!formData.checkout) {
      newErrors.checkout = "Check-out date is required";
    } else if (formData.checkin && formData.checkout <= formData.checkin) {
      newErrors.checkout = "Check-out must be after check-in";
    }

    if (!formData.guests) {
      newErrors.guests = "Number of guests is required";
    } else if (parseInt(formData.guests) < 1 || parseInt(formData.guests) > 20) {
      newErrors.guests = "Guests must be between 1 and 20";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setSubmitStatus("success");
      setFormData({ name: "", email: "", phone: "", checkin: "", checkout: "", guests: "", message: "" });
      setErrors({});
    } catch (err: any) {
      setSubmitStatus("error");
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Get today's date for min attribute
  const today = new Date().toISOString().split("T")[0];

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-primary-dark relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-primary-light blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-5 md:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left content */}
          <div className="text-cream">
            <span className="text-accent-light text-xs font-medium tracking-[0.25em] uppercase">
              Get In Touch
            </span>
            <h2 className="heading-xl text-cream text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
              Plan Your
              <br />
              Escape
            </h2>
            <div className="section-line mb-8" />
            <p className="text-cream/70 text-base md:text-lg leading-relaxed mb-10">
              Ready to experience the serenity of Lokavana? Send us a message
              and we&apos;ll help you plan the perfect riverside getaway.
            </p>

            {/* Contact info cards */}
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cream/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-cream text-sm font-medium">Location</p>
                  <p className="text-cream/60 text-sm">Riverside, Nature Valley</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cream/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-cream text-sm font-medium">Email</p>
                  <p className="text-cream/60 text-sm">hello@lokavana.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cream/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <p className="text-cream text-sm font-medium">Phone</p>
                  <p className="text-cream/60 text-sm">+91 98765 43210</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-8 md:p-10 border border-cream/10">
            <form onSubmit={handleSubmit} noValidate className="space-y-5" id="contact-form">
              {/* Name */}
              <div>
                <label htmlFor="contact-name" className="text-cream/80 text-sm font-medium mb-2 block">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Your name"
                  className={`input-field rounded-lg ${errors.name ? "!border-red-400" : ""}`}
                />
                {errors.name && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="contact-email" className="text-cream/80 text-sm font-medium mb-2 block">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="you@example.com"
                  className={`input-field rounded-lg ${errors.email ? "!border-red-400" : ""}`}
                />
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="contact-phone" className="text-cream/80 text-sm font-medium mb-2 block">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="+91 98765 43210"
                  className={`input-field rounded-lg ${errors.phone ? "!border-red-400" : ""}`}
                />
                {errors.phone && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.phone}</p>
                )}
              </div>

              {/* Check-in / Check-out row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-checkin" className="text-cream/80 text-sm font-medium mb-2 block">
                    Check-in Date
                  </label>
                  <input
                    id="contact-checkin"
                    type="date"
                    value={formData.checkin}
                    min={today}
                    onChange={(e) => handleChange("checkin", e.target.value)}
                    className={`input-field rounded-lg ${errors.checkin ? "!border-red-400" : ""}`}
                  />
                  {errors.checkin && (
                    <p className="text-red-400 text-xs mt-1.5">{errors.checkin}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="contact-checkout" className="text-cream/80 text-sm font-medium mb-2 block">
                    Check-out Date
                  </label>
                  <input
                    id="contact-checkout"
                    type="date"
                    value={formData.checkout}
                    min={formData.checkin || today}
                    onChange={(e) => handleChange("checkout", e.target.value)}
                    className={`input-field rounded-lg ${errors.checkout ? "!border-red-400" : ""}`}
                  />
                  {errors.checkout && (
                    <p className="text-red-400 text-xs mt-1.5">{errors.checkout}</p>
                  )}
                </div>
              </div>

              {/* Number of Guests */}
              <div>
                <label htmlFor="contact-guests" className="text-cream/80 text-sm font-medium mb-2 block">
                  Number of Guests
                </label>
                <input
                  id="contact-guests"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.guests}
                  onChange={(e) => handleChange("guests", e.target.value)}
                  placeholder="e.g. 2"
                  className={`input-field rounded-lg ${errors.guests ? "!border-red-400" : ""}`}
                />
                {errors.guests && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.guests}</p>
                )}
              </div>

              {/* Message */}
              <div>
                <label htmlFor="contact-message" className="text-cream/80 text-sm font-medium mb-2 block">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  placeholder="Tell us about your ideal stay..."
                  className={`input-field rounded-lg resize-none ${errors.message ? "!border-red-400" : ""}`}
                />
                {errors.message && (
                  <p className="text-red-400 text-xs mt-1.5">{errors.message}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full justify-center rounded-lg !bg-accent hover:!bg-accent-light disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </>
                )}
              </button>

              {/* Status messages */}
              {submitStatus === "success" && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-3">
                  <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-green-400 text-sm">
                    Message sent successfully! A confirmation email has been sent to your inbox. We&apos;ll get back to you within 24 hours.
                  </p>
                </div>
              )}

              {submitStatus === "error" && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                  <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-400 text-sm">
                    {errorMessage}
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
