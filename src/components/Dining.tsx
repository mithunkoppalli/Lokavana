"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export default function Dining() {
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
      id="dining"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-warm-white"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image side — LEFT */}
          <div className="relative group">
            <div className="relative overflow-hidden rounded-2xl aspect-[4/5] img-hover-zoom">
              <Image
                src="/images/19944117-e7e0-4a6f-b7b3-414680a43c29.webp"
                alt="Dining experience at Lokavana with fresh local cuisine"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/30 via-transparent to-transparent" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-4 -left-4 w-24 h-24 border-t-2 border-l-2 border-accent/30 rounded-tl-lg" />
            <div className="absolute -bottom-4 -right-4 w-24 h-24 border-b-2 border-r-2 border-accent/30 rounded-br-lg" />
            {/* Floating badge */}
            <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-sm shadow-xl rounded-lg px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-accent font-semibold text-sm">
                    Farm to Table
                  </p>
                  <p className="text-charcoal-light text-xs">
                    Freshly prepared daily
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Text side — RIGHT */}
          <div>
            <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
              Culinary Journey
            </span>
            <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
              Flavours of
              <br />
              Lokavana
            </h2>
            <div className="section-line mb-8" />
            <p className="text-charcoal-light text-base md:text-lg leading-relaxed mb-6">
              Dining at Lokavana is an experience that celebrates the rich culinary 
              heritage of Karnataka. Every meal is a love letter to the land — crafted 
              from the freshest local produce, aromatic spices, and time-honoured recipes 
              passed down through generations.
            </p>
            <p className="text-charcoal-light text-base md:text-lg leading-relaxed mb-8">
              Savour traditional Mysuru-style breakfasts, lunch platters bursting with 
              seasonal vegetables, and evening spreads that blend local flavours with 
              creative flair. Whether you&apos;re enjoying a steaming cup of filter coffee 
              at dawn or a homestyle dinner under the stars, every bite connects you 
              deeper to this land.
            </p>

            {/* Food highlights */}
            <div className="space-y-4">
              {[
                {
                  icon: "🌾",
                  title: "Locally Sourced",
                  desc: "Ingredients fresh from nearby farms and our own garden",
                },
                {
                  icon: "🍳",
                  title: "Traditional Recipes",
                  desc: "Authentic Karnataka cuisine prepared with love",
                },
                {
                  icon: "☕",
                  title: "Filter Coffee & Chai",
                  desc: "Estate-grown coffee and aromatic spiced tea",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 group"
                >
                  <span className="text-2xl flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300">
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-charcoal font-semibold text-sm mb-0.5">
                      {item.title}
                    </p>
                    <p className="text-charcoal-light text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
