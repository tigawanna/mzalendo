import { CheckCircle, Navigation, ShieldCheck, UsersRound } from "lucide-react";

function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

const POLYGON_CLIPS = Array.from({ length: 24 }, (_, i) => {
  const r1 = seededRandom(i * 4);
  const r2 = seededRandom(i * 4 + 1);
  const r3 = seededRandom(i * 4 + 2);
  const r4 = seededRandom(i * 4 + 3);
  return `polygon(${(r1 * 20).toFixed(2)}% 0%, 100% ${(r2 * 30).toFixed(2)}%, ${(80 + r3 * 20).toFixed(2)}% 100%, 0% ${(70 + r4 * 30).toFixed(2)}%)`;
});

export function LandingFeatures() {
  return (
    <section id="features" className="scroll-mt-20 px-6 py-24">
      <div className="container">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="flex min-h-[400px] flex-col justify-between rounded-xl border border-border/20 bg-base-200 p-10 md:col-span-8">
            <div>
              <span className="mb-6 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                ACCURATE GEOGRAPHY
              </span>
              <h3 className="mb-6 font-serif text-4xl text-primary">
                Precise Boundaries. No Ambiguity.
              </h3>
              <p className="max-w-lg text-lg text-base-content/60">
                We map the pulse of Kenya with high-resolution ward and constituency polygons,
                ensuring you know exactly where your civic duties begin.
              </p>
            </div>
            <div className="mt-8 h-48 overflow-hidden rounded-lg bg-neutral">
              <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/5 via-earth-green-100/20 to-transparent">
                <div className="grid size-full grid-cols-6 gap-px opacity-20">
                  {POLYGON_CLIPS.map((clip, i) => (
                    <div
                      key={i}
                      className="border border-primary/30"
                      style={{ clipPath: clip }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-xl bg-primary p-10 text-primary-content md:col-span-4">
            <ShieldCheck className="mb-6 size-12" />
            <h3 className="mb-4 font-serif text-2xl">Correct Roles</h3>
            <p className="mb-6 leading-relaxed opacity-80">
              Direct links to your MCA, MP, and Governor with verified profiles. No more guessing
              who represents your interests.
            </p>
            <hr className="mb-6 border-primary-content/20" />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-4" /> Verified Profiles
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle className="size-4" /> Legislative History
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-neutral p-10 md:col-span-4">
            <h3 className="mb-4 font-serif text-xl text-primary">Location Aware</h3>
            <p className="mb-6 text-sm text-base-content/60">
              With your consent, we use precise geolocation to instantly surface the specific ward
              and constituency you are standing in.
            </p>
            <button className="flex items-center gap-2 font-semibold text-primary transition-all hover:gap-3">
              Grant Access <Navigation className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-8 rounded-xl border border-border/30 bg-base-200 p-10 md:col-span-8">
            <div className="hidden sm:block">
              <UsersRound className="size-14 text-terracotta" />
            </div>
            <div>
              <h3 className="mb-2 font-serif text-2xl text-base-content">
                Community Insights Layer
              </h3>
              <p className="text-sm text-base-content/60">
                Go beyond boundaries. View crowdsourced notes on local progress, public meetings,
                and community updates specific to your area.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
