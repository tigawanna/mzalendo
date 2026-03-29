import { Link } from "@tanstack/react-router";

const RESOURCES = [
  { label: "Home", href: "/" },
  { label: "Wards", href: "/wards" },
  { label: "Ward Map", href: "/wards/map" },
] as const;

const COMPANY = [
  { label: "Contact", href: "#" },
  { label: "FAQs", href: "#" },
  { label: "About Us", href: "#" },
] as const;

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-secondary/50">
      <div className="container px-8 py-16">
        <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-3 lg:grid-cols-4">
          <div className="space-y-8">
            <div className="flex flex-col gap-4">
              <Link to="/" className="font-serif text-2xl font-black text-primary">
                Mzalendo<span className="text-terracotta">.</span>
              </Link>
              <div className="h-px w-32 bg-primary/20" />
            </div>
          </div>

          <div className="hidden lg:block" />

          <div>
            <h4 className="mb-6 font-serif font-bold text-primary">Resources</h4>
            <ul className="space-y-3">
              {RESOURCES.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-base-content/60 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-6 font-serif font-bold text-primary">Company</h4>
            <ul className="space-y-3">
              {COMPANY.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-base-content/60 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mb-8 flex flex-col items-center justify-between gap-4 border-t border-border/30 pt-8 md:flex-row">
          <p className="text-xs text-base-content/60">
            &copy; {currentYear} Mzalendo. All Rights Reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-base-content/60 hover:text-primary">
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-base-content/60 hover:text-primary">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden leading-[0]">
        <div className="flex h-32 w-full items-end justify-center opacity-10 md:h-48">
          <svg
            viewBox="0 0 1200 200"
            className="w-full text-base-content"
            preserveAspectRatio="xMidYMax meet"
          >
            <path
              d="M0,200 L0,140 L30,140 L30,120 L50,120 L50,140 L70,140 L70,100 L90,100 L90,80 L100,80 L100,100 L110,100 L110,140 L140,140 L140,90 L155,90 L155,60 L165,60 L165,90 L180,90 L180,140 L210,140 L210,110 L230,110 L230,130 L250,130 L250,140 L280,140 L280,70 L290,70 L290,50 L300,50 L300,70 L310,70 L310,140 L340,140 L340,120 L360,120 L360,100 L370,100 L370,120 L380,120 L380,140 L420,140 L420,60 L430,60 L430,40 L440,30 L450,40 L450,60 L460,60 L460,140 L490,140 L490,110 L510,110 L510,90 L520,90 L520,70 L530,70 L530,90 L540,90 L540,110 L560,110 L560,140 L600,140 L600,80 L610,80 L610,50 L625,45 L640,50 L640,80 L650,80 L650,140 L680,140 L680,120 L700,120 L700,140 L730,140 L730,90 L740,90 L740,60 L755,55 L770,60 L770,90 L780,90 L780,140 L820,140 L820,100 L840,100 L840,130 L860,130 L860,140 L900,140 L900,110 L910,110 L910,80 L920,80 L920,110 L930,110 L930,140 L960,140 L960,120 L980,120 L980,100 L1000,100 L1000,120 L1020,120 L1020,140 L1060,140 L1060,90 L1070,90 L1070,65 L1085,60 L1100,65 L1100,90 L1110,90 L1110,140 L1140,140 L1140,120 L1160,120 L1160,140 L1200,140 L1200,200 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </footer>
  );
}
