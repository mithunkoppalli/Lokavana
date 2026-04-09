"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("visible");
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const scrollToContact = () => {
    const el = document.querySelector("#contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="reveal visible relative w-full min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/IMG_4076.webp"
          alt="Lokavana riverside farmstay surrounded by lush nature"
          fill
          className="object-cover"
          sizes="100vw"
          quality={85}
          priority
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 md:px-8 text-center">


        {/* Badge */}
        <div className="animate-fade-in inline-flex items-center gap-2 px-5 py-2 rounded-full glass mb-8">
          <div className="w-2 h-2 rounded-full bg-accent-light animate-pulse" />
          <span className="text-cream/90 text-xs font-medium tracking-[0.2em] uppercase">
            Riverside Farmstay
          </span>
        </div>

        {/* Heading */}
        <h1 className="heading-xl text-cream text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-6 animate-fade-in-up">
          Lokavana
          <span className="block text-accent-light mt-2 text-2xl sm:text-3xl md:text-4xl font-normal tracking-wide">
            Riverside Farmstay
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-cream/60 text-sm tracking-[0.15em] uppercase mb-6 animate-fade-in-up animate-delay-200">
          Located right along the river
        </p>

        {/* Description */}
        <p className="text-cream/80 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up animate-delay-300">
          Stay surrounded by flowing water, fresh air, and peaceful nature.
          <br className="hidden sm:block" />A serene escape where luxury meets
          the wilderness.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animate-delay-400">
          <button onClick={scrollToContact} className="btn-primary">
            Book Your Stay
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </button>
          <a
            href="#nature"
            onClick={(e) => {
              e.preventDefault();
              document
                .querySelector("#nature")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn-outline"
          >
            Explore
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-fade-in animate-delay-600">
        <div className="flex flex-col items-center gap-2">
          <span className="text-cream/40 text-[10px] tracking-[0.3em] uppercase">
            Scroll
          </span>
          <div className="w-[1px] h-10 bg-gradient-to-b from-cream/40 to-transparent relative overflow-hidden">
            <div className="w-full h-4 bg-cream/80 absolute animate-[shimmer_2s_ease-in-out_infinite] top-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
