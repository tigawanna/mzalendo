import { createFileRoute } from "@tanstack/react-router";
import {
  LandingNavbar,
  LandingHero,
  LandingProblem,
  LandingFeatures,
  LandingHowItWorks,
  LandingTrustBanner,
  LandingAudience,
  LandingCTA,
  LandingFooter,
} from "./-components/landing";

export const Route = createFileRoute("/")({ component: LandingPage });

function LandingPage() {
  return (
    <div data-test="landing-page" className="min-h-screen bg-base-100 font-sans text-base-content">
      <LandingNavbar />
      <LandingHero />
      <LandingProblem />
      <LandingFeatures />
      <LandingHowItWorks />
      <LandingTrustBanner />
      <LandingAudience />
      <LandingCTA />
      <LandingFooter />
    </div>
  );
}
