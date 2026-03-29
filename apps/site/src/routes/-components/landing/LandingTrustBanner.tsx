import { BadgeCheck } from "lucide-react";

export function LandingTrustBanner() {
  return (
    <div className="bg-terracotta/10 px-6 py-6">
      <div className="container flex flex-col items-center justify-center gap-4 text-center md:flex-row md:gap-8 md:text-left">
        <div className="flex items-center gap-3">
          <BadgeCheck className="size-5 text-terracotta" />
          <span className="text-sm font-bold uppercase tracking-tighter text-terracotta">
            Civic Trust Guaranteed
          </span>
        </div>
        <p className="text-sm font-medium text-base-content">
          All community submissions are moderated through a{" "}
          <span className="font-bold text-terracotta">read-first approach</span> to ensure accuracy
          and non-partisan clarity.
        </p>
      </div>
    </div>
  );
}
