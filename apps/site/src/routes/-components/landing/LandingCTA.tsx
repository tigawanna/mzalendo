import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";

export function LandingCTA() {
  return (
    <section id="cta" className="relative overflow-hidden px-6 py-24">
      <div className="absolute inset-0 z-0 bg-primary" />
      <div className="absolute inset-0 z-10 opacity-5">
        <div
          className="size-full"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 20px,
              rgba(255,255,255,0.1) 20px,
              rgba(255,255,255,0.1) 21px
            ),
            repeating-linear-gradient(
              -45deg,
              transparent,
              transparent 20px,
              rgba(255,255,255,0.1) 20px,
              rgba(255,255,255,0.1) 21px
            )`,
          }}
        />
      </div>

      <div className="relative z-20 mx-auto max-w-4xl text-center">
        <h2 className="mb-8 font-serif text-4xl tracking-tighter text-primary-content md:text-5xl">
          Your Civic Journey Starts Here.
        </h2>
        <p className="mx-auto mb-12 max-w-2xl text-lg text-primary-content/80">
          Step into the map and claim your place in the modern archive of Kenyan democracy.
        </p>
        <Link to="/wards" search={{ page: 1, perPage: 24, sortBy: "name", sortOrder: "asc", q: "" }}>
          <Button
            size="lg"
            className="mx-auto flex items-center gap-3 rounded-xl bg-base-200 px-10 py-5 text-xl font-bold text-primary shadow-xl transition-transform hover:scale-105 hover:bg-base-100"
          >
            Explore wards
            <Compass className="size-5" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
