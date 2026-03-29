interface Step {
  number: string;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  {
    number: "1",
    title: "Explore",
    description: "Browse the national map to see the vast hierarchy of Kenya's governance units.",
  },
  {
    number: "2",
    title: "Search / Location",
    description:
      "Search for a specific area or use your current location for instant identification.",
  },
  {
    number: "3",
    title: "See Boundaries",
    description:
      "Visualize the exact physical limits of your Ward and Constituency on a modern map.",
  },
  {
    number: "4",
    title: "Contribute",
    description: "Sign in with Google to share localized insights or report boundary inaccuracies.",
  },
];

export function LandingHowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border/10 bg-base-100 px-6 py-24"
    >
      <div className="container">
        <div className="mb-20">
          <h2 className="font-serif text-4xl tracking-tight text-primary">How it Works</h2>
          <p className="mt-2 text-base-content/60">
            Connecting with your civic identity in four simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="animate-fade-in relative"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute -top-10 -left-4 z-0 select-none text-6xl font-black text-neutral">
                {step.number}
              </div>
              <div className="relative z-10 pt-4">
                <h4 className="mb-2 font-bold text-primary">{step.title}</h4>
                <p className="text-sm text-base-content/60">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
