import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Map } from "lucide-react";

interface HierarchyCard {
  level: string;
  title: string;
  count: string;
  description: string;
}

const HIERARCHY: HierarchyCard[] = [
  {
    level: "Level 01",
    title: "Counties",
    count: "47",
    description: "Executive leadership and decentralized governance units.",
  },
  {
    level: "Level 02",
    title: "Constituencies",
    count: "290",
    description: "Legislative representation at the National Assembly.",
  },
  {
    level: "Level 03",
    title: "Wards",
    count: "1,450",
    description: "Your most immediate point of civic engagement and local MCA representation.",
  },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden px-6 pt-16 pb-24">
      <div className="container grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
        <div className="z-10">
          <h1 className="animate-fade-in mb-6 font-serif text-5xl leading-tight tracking-tighter text-primary md:text-7xl">
            Know your ward.
            <br />
            Know your representatives.
          </h1>

          <p
            className="animate-fade-in mb-10 max-w-xl text-xl leading-relaxed text-base-content/60"
            style={{ animationDelay: "100ms" }}
          >
            The definitive digital archive for Kenyan civic structure. From the boundaries of your
            Ward to the leadership in your County, navigate the hierarchy that defines your voice.
          </p>

          <div
            className="animate-fade-in flex flex-col gap-4 sm:flex-row"
            style={{ animationDelay: "200ms" }}
          >
            <Link
              to="/wards"
              search={{ page: 1, perPage: 24, sortBy: "name", sortOrder: "asc", q: "" }}
            >
              <Button
                size="lg"
                className="gap-2 rounded-xl bg-primary px-8 text-lg font-semibold text-primary-content"
              >
                Explore wards
                <Map className="size-5" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="rounded-xl px-8 text-lg font-semibold text-primary"
              >
                How it works
              </Button>
            </a>
          </div>
        </div>

        <div className="animate-fade-in relative" style={{ animationDelay: "300ms" }}>
          <div className="relative flex aspect-square w-full items-center justify-center">
            <div className="absolute inset-0 pointer-events-none opacity-10">
              <div className="size-full rounded-full bg-linear-to-br from-primary/40 via-earth-green-200/30 to-transparent" />
            </div>

            <div className="relative z-10 grid w-full grid-cols-2 gap-4">
              {HIERARCHY.map((card, index) => (
                <div
                  key={card.title}
                  className={`rounded-xl border border-border/10 bg-base-200 p-6 shadow-sm transition-transform duration-500 hover:rotate-0 ${
                    index === 0
                      ? "-rotate-3"
                      : index === 1
                        ? "translate-y-12 rotate-2"
                        : "col-span-2 -translate-y-4 translate-x-8 border-l-4 border-l-primary shadow-md hover:translate-x-0"
                  }`}
                >
                  <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-terracotta">
                    {card.level}
                  </span>
                  <h3 className="font-serif text-xl text-primary">
                    {card.count} {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-base-content/60">{card.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
