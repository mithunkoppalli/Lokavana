"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const rooms = [
  {
    id: "room-double",
    title: "Normal Double Bedroom",
    image: "/images/IMG_3964.webp",
    price: "₹3,500",
    per: "/ night",
    features: [
      { icon: "🛏️", text: "Spacious king-size bed" },
      { icon: "🚿", text: "Attached bathroom" },
      { icon: "🌿", text: "Panoramic nature view" },
    ],
    description:
      "A luxurious private room with stunning views of the surrounding forest and river. Perfect for couples and solo travelers seeking tranquility.",
  },
  {
    id: "room-dorm",
    title: "Dorm Room",
    image: "/images/IMG_4071.webp",
    price: "₹1,200",
    per: "/ bed / night",
    features: [
      { icon: "🛌", text: "Comfortable multiple beds" },
      { icon: "👥", text: "Suitable for groups" },
      { icon: "💰", text: "Budget friendly" },
    ],
    description:
      "Shared accommodation designed for social travelers and groups. Clean, comfortable, and surrounded by nature at an accessible price.",
  },
];

export default function Rooms() {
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

  const scrollToContact = () => {
    const el = document.querySelector("#contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="rooms"
      ref={sectionRef}
      className="reveal py-24 md:py-32 bg-warm-white"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Section header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="text-accent text-xs font-medium tracking-[0.25em] uppercase">
            Accommodation
          </span>
          <h2 className="heading-xl text-primary-dark text-3xl sm:text-4xl md:text-5xl mt-4 mb-6">
            Luxurious Wide Rooms
          </h2>
          <div className="section-line mx-auto mb-6" />
          <p className="text-charcoal-light text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Choose from our thoughtfully designed rooms, each offering comfort
            and connection with nature.
          </p>
        </div>

        {/* Room cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
          {rooms.map((room) => (
            <article
              key={room.id}
              id={room.id}
              className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-2xl card-hover border border-beige/50"
            >
              {/* Image */}
              <div className="relative h-64 sm:h-72 overflow-hidden img-hover-zoom">
                <Image
                  src={room.image}
                  alt={room.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  loading="lazy"
                />
                {/* Price badge */}
                <div className="absolute top-5 right-5 bg-white/95 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                  <span className="text-primary font-bold text-lg">
                    {room.price}
                  </span>
                  <span className="text-charcoal-light text-xs ml-1">
                    {room.per}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-7 md:p-8">
                <h3 className="heading-md text-primary-dark text-xl md:text-2xl mb-3">
                  {room.title}
                </h3>
                <p className="text-charcoal-light text-sm leading-relaxed mb-6">
                  {room.description}
                </p>

                {/* Features */}
                <div className="space-y-3 mb-8">
                  {room.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-lg">{feature.icon}</span>
                      <span className="text-charcoal text-sm font-medium">
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Book button */}
                <button
                  onClick={scrollToContact}
                  className="btn-primary w-full justify-center"
                >
                  Book Now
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
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
