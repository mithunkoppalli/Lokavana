"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const features = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
    text: "Eco-friendly construction",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
    text: "Natural surroundings",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
    text: "Peaceful atmosphere",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
    text: "Authentic farmstay experience",
  },
];

export default function OrganicLiving() {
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
      { threshold: 0.1 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="organic"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-cream"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image side */}
          <div className="relative group">
            <div className="relative overflow-hidden rounded-lg aspect-[4/5] img-hover-zoom">
              <Image
                src="/images/290d585d-3977-4cee-a83f-699dda9c6151.webp"
                alt="Eco-friendly farmstay cottage surrounded by organic garden at Lokavana"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
              />
            </div>
            {/* Decorative frame */}
            <div className="absolute -top-4 -left-4 w-24 h-24 border-t-2 border-l-2 border-accent/30 rounded-tl-lg" />
            <div className="absolute -bottom-4 -right-4 w-24 h-24 border-b-2 border-r-2 border-accent/30 rounded-br-lg" />
            {/* Floating card */}
            <div className="absolute -bottom-6 -right-6 md:bottom-8 md:-right-8 bg-white shadow-xl rounded-lg p-5 max-w-[200px]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <span className="text-primary font-semibold text-sm">100%</span>
              </div>
              <p className="text-charcoal-light text-xs leading-relaxed">
                Sustainably built with natural materials
              </p>
            </div>
          </div>

          {/* Content side */}
          <div>
            <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
              Sustainability
            </span>
            <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
              Organically
              <br />
              Crafted
            </h2>
            <div className="section-line mb-8" />
            <p className="text-charcoal-light text-base md:text-lg leading-relaxed mb-10">
              Lokavana is built with natural materials and designed to blend
              comfort with sustainability. Every detail is crafted to honor
              the environment while providing an unforgettable stay.
            </p>

            {/* Feature list */}
            <div className="space-y-5">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 group"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-cream transition-all duration-300 flex-shrink-0">
                    {feature.icon}
                  </div>
                  <span className="text-charcoal text-base font-medium">
                    {feature.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
