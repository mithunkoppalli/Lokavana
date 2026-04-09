"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const images = [
  { src: "/images/IMG_3950.webp", alt: "Lokavana resort view with lush greenery", label: "Resort" },
  { src: "/images/IMG_3952.webp", alt: "Serene riverside setting at Lokavana", label: "Riverside" },
  { src: "/images/IMG_3956.webp", alt: "Beautiful nature surroundings at Lokavana farmstay", label: "Nature" },
  { src: "/images/IMG_3957.webp", alt: "Peaceful morning at Lokavana retreat", label: "Retreat" },
];

export default function Nature() {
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
      id="nature"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-warm-white"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Section header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
            Immerse Yourself
          </span>
          <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
            Between Nature
          </h2>
          <div className="section-line mx-auto mb-6" />
          <p className="text-charcoal-light text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Wake up to birdsong, open skies, and greenery all around.
            <br className="hidden sm:block" />A peaceful escape from busy life.
          </p>
        </div>

        {/* Image grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {images.map((img, i) => (
            <div
              key={img.label}
              className={`group relative overflow-hidden rounded-lg aspect-[3/4] sm:aspect-[4/5] img-hover-zoom card-hover ${
                i === 0 ? "sm:col-span-2 sm:row-span-2 sm:aspect-square" : ""
              }`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover"
                sizes={
                  i === 0
                    ? "(max-width: 640px) 100vw, 50vw"
                    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                }
                loading="lazy"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              {/* Label */}
              <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                <span className="text-cream text-sm font-medium tracking-widest uppercase">
                  {img.label}
                </span>
              </div>
              {/* Corner accent */}
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cream/0 group-hover:border-cream/50 transition-all duration-500 rounded-tr-sm" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
