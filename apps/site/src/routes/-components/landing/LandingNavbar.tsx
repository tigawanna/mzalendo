import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/tanstack/router/use-theme";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { lazy, Suspense, useState } from "react";

const DashboardLink = lazy(() => import("./LandingDashboardLink"));

const NAV_LINKS = [
  { label: "Explore", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "About", href: "#audience" },
] as const;

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { theme, updateTheme } = useTheme();

  function toggleTheme() {
    const newTheme = theme === "light" ? "dark" : "light";
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      try {
        (
          document as unknown as { startViewTransition: (cb: () => void) => void }
        ).startViewTransition(() => updateTheme(newTheme));
        return;
      } catch {
        /* fallback below */
      }
    }
    updateTheme(newTheme);
  }

  return (
    <nav className="sticky top-0 z-50 bg-base-100">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="font-serif text-2xl tracking-tighter text-primary">
          Mzalendo<span className="text-terracotta">.</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-base-content/60 transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}

          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-base-content/60 transition-colors hover:text-primary"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </button>

          <Suspense
            fallback={
              <Link to="/auth" search={{ returnTo: pathname }}>
                <Button
                  size="sm"
                  className="rounded-xl bg-earth-green-700 px-6 font-semibold text-white hover:bg-earth-green-800"
                >
                  Sign In
                </Button>
              </Link>
            }
          >
            <DashboardLink />
          </Suspense>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-base-content/60 transition-colors hover:text-primary"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-base-content"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-border" />

      {mobileOpen && (
        <div className="space-y-4 bg-base-100 p-6 md:hidden">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block text-base-content/60 transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/auth/signup"
            search={{ returnTo: "/kitchens/new/wizard" }}
            onClick={() => setMobileOpen(false)}
          >
            <Button variant="outline" className="w-full rounded-xl">
              Start Your Kitchen
            </Button>
          </Link>
          <Link to="/auth" search={{ returnTo: pathname }}>
            <Button className="w-full rounded-xl bg-earth-green-700 text-white hover:bg-earth-green-800">
              Sign In
            </Button>
          </Link>
        </div>
      )}
    </nav>
  );
}
