import { FlaskConical, SquarePen, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface AudienceItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

const AUDIENCES: AudienceItem[] = [
  {
    icon: User,
    title: "Citizens",
    description:
      "Know exactly who represents you and where to go for local services or engagement.",
  },
  {
    icon: SquarePen,
    title: "Contributors",
    description:
      "Help keep the archive fresh by adding community notes and local context to ward profiles.",
  },
  {
    icon: FlaskConical,
    title: "Researchers",
    description:
      "Access clean, structured data on Kenyan administrative boundaries and representation.",
  },
];

export function LandingAudience() {
  return (
    <section id="audience" className="scroll-mt-20 bg-base-200 px-6 py-24">
      <div className="container">
        <h2 className="mb-12 text-center font-serif text-3xl font-bold text-primary">
          Built for Every Kenyan
        </h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {AUDIENCES.map((audience, index) => {
            const Icon = audience.icon;
            return (
              <div
                key={audience.title}
                className="animate-fade-in rounded-xl border border-transparent bg-base-100 p-8 text-center transition-all hover:border-border/30 hover:bg-base-200"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-primary/5">
                  <Icon className="size-7 text-primary" />
                </div>
                <h4 className="mb-3 text-xl font-bold text-base-content">{audience.title}</h4>
                <p className="text-sm leading-relaxed text-base-content/60">
                  {audience.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
