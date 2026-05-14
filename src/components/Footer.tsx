import Image from "next/image";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Experience", href: "#nature" },
  { label: "Rooms", href: "#rooms" },
  { label: "Attractions", href: "#attractions" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-cream/70 py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Image
                src="/images/lokavana.svg"
                alt="Lokavana Logo"
                width={120}
                height={38}
                className="object-contain opacity-60 hover:opacity-100 transition-opacity"
                unoptimized
              />
            </div>
            <p className="text-cream/40 text-sm tracking-widest uppercase mb-4">
              Riverside Farmstay
            </p>
            <p className="text-cream/50 text-sm leading-relaxed max-w-xs">
              A peaceful riverside escape where luxury meets nature. Experience
              the authentic charm of sustainable living.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-cream text-sm font-medium tracking-widest uppercase mb-5">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-3" role="navigation" aria-label="Footer navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-cream/50 hover:text-accent-light transition-colors duration-300 text-sm"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact info */}
          <div>
            <h4 className="text-cream text-sm font-medium tracking-widest uppercase mb-5">
              Contact
            </h4>
            <div className="space-y-3 text-sm">
              <p className="text-cream/50">
                <span className="text-cream/70">Email:</span> kaushaloff@gmail.com
              </p>
              <p className="text-cream/50">
                <span className="text-cream/70">Phone:</span> +91 78996 16501
              </p>
              <p className="text-cream/50">
                <span className="text-cream/70">Location:</span> K. Shettihalli, Srirangapatna, Karnataka, 571807
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-cream/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-cream/30 text-xs">
            &copy; {year} Lokavana. All rights reserved.
          </p>
          <p className="text-cream/20 text-xs">
            Crafted with care for nature lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
