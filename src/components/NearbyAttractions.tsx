"use client";

import { useEffect, useRef } from "react";

const attractions = [
  { name: "Nimshamba Temple", distance: "2.3 km" },
  { name: "Payana", distance: "10 km" },
  { name: "Balamuri Falls", distance: "17 km" },
  { name: "Tippu Sultan Darga", distance: "4.5 km" },
  { name: "Ranganathittu Bird Sanctuary", distance: "8.4 km" },
  { name: "Ranganathaswamy Temple", distance: "5.4 km" },
  { name: "Karighatta", distance: "2.5 km" },
];

export default function NearbyAttractions() {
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
      id="attractions"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-cream"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Section header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
            Explore the Region
          </span>
          <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
            Nearby Attractions
          </h2>
          <div className="section-line mx-auto mb-6" />
          <p className="text-charcoal-light text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Lokavana is perfectly positioned near iconic temples, waterfalls, and
            nature sanctuaries. Discover the best of Karnataka, just minutes away.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {attractions.map((attraction, i) => (
            <div
              key={attraction.name}
              className="group relative bg-white rounded-xl p-6 border border-beige/50 card-hover overflow-hidden"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* Subtle top accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/60 via-primary-light/40 to-primary/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="flex items-center gap-4">
                {/* Map pin icon */}
                <div className="w-12 h-12 rounded-full bg-primary/8 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors duration-300">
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
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-charcoal font-semibold text-base leading-tight mb-1 group-hover:text-primary transition-colors duration-300">
                    {attraction.name}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <svg
                      className="w-3.5 h-3.5 text-accent-light flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                      />
                    </svg>
                    <span className="text-charcoal-light text-sm">
                      from Lokavana
                    </span>
                  </div>
                </div>

                {/* Distance badge */}
                <div className="flex-shrink-0 bg-primary/8 group-hover:bg-primary group-hover:text-cream text-primary rounded-full px-4 py-1.5 transition-all duration-300">
                  <span className="font-semibold text-sm whitespace-nowrap">
                    {attraction.distance}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <div className="text-center mt-12">
          <p className="text-charcoal-light text-sm">
            <svg
              className="w-4 h-4 inline-block mr-1.5 -mt-0.5 text-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Our team can arrange guided tours and transport to all nearby attractions.
          </p>
        </div>
      </div>
    </section>
  );
}
