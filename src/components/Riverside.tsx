"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export default function Riverside() {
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
      id="riverside"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-cream"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text side — LEFT */}
          <div className="order-2 lg:order-1">
            <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
              Tranquility Awaits
            </span>
            <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
              The Riverside
              <br />
              Experience
            </h2>
            <div className="section-line mb-8" />
            <p className="text-charcoal-light text-base md:text-lg leading-relaxed mb-6">
              At Lokavana, the river isn&apos;t just a backdrop — it&apos;s the heartbeat of your stay. 
              Wake to the gentle murmur of flowing water, feel the cool riverside breeze on your 
              skin, and let the rhythm of nature wash away every trace of city stress.
            </p>
            <p className="text-charcoal-light text-base md:text-lg leading-relaxed mb-8">
              Spend lazy afternoons reading by the water&apos;s edge, watch kingfishers dart 
              across the surface at golden hour, or simply sit in stillness as the river 
              carries your worries downstream. The riverside at Lokavana is where time 
              slows and your soul finds rest.
            </p>

            {/* Highlights */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Crystal Clear", desc: "Pristine river water" },
                { label: "Bird Watching", desc: "Rare species spotted" },
                { label: "Kayaking", desc: "Adventure awaits" },
                { label: "Sunset Views", desc: "Golden hour magic" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white rounded-lg p-4 border border-beige/50 hover:shadow-md transition-shadow duration-300"
                >
                  <p className="text-primary font-semibold text-sm mb-1">
                    {item.label}
                  </p>
                  <p className="text-charcoal-light text-xs">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Image side — RIGHT */}
          <div className="relative group order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-2xl aspect-[4/5] img-hover-zoom">
              <Image
                src="/images/IMG_4256.webp"
                alt="Serene riverside view at Lokavana with flowing water and lush greenery"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                loading="lazy"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/30 via-transparent to-transparent" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-primary/20 rounded-tr-lg" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-primary/20 rounded-bl-lg" />
            {/* Floating badge */}
            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm shadow-xl rounded-lg px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-primary font-semibold text-sm">
                    Riverside Location
                  </p>
                  <p className="text-charcoal-light text-xs">Steps from the water</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
