import { MapPinOff, SearchX, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ProblemItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

const PROBLEMS: ProblemItem[] = [
  {
    icon: SearchX,
    title: "Scattered Data",
    description:
      "Boundaries and official roles are often locked in PDFs or fragmented across outdated government portals.",
  },
  {
    icon: MapPinOff,
    title: "Identity Friction",
    description:
      'Answering "where am I?" in the civic hierarchy shouldn\'t require a legal degree or complex search.',
  },
  {
    icon: Users,
    title: "Fragmented Knowledge",
    description:
      "Community insights regarding local progress are rarely tied to the actual geographical ward they belong to.",
  },
];

export function LandingProblem() {
  return (
    <section className="bg-secondary px-6 py-24">
      <div className="mx-auto max-w-4xl">
        <div className="mb-16 text-center">
          <h2 className="mb-4 font-serif text-3xl font-bold text-base-content">The Clarity Gap</h2>
          <div className="mx-auto h-1 w-16 bg-terracotta" />
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {PROBLEMS.map((problem, index) => {
            const Icon = problem.icon;
            return (
              <div
                key={problem.title}
                className="animate-fade-in space-y-4"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <Icon className="size-9 text-terracotta" />
                <h4 className="text-lg font-bold text-base-content">{problem.title}</h4>
                <p className="text-sm leading-relaxed text-base-content/60">
                  {problem.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
