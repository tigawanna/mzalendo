import { viewerqueryOptions, type TViewer } from "@/data-access-layer/auth/viewer";
import { usePgliteInit } from "@/lib/db/use-pglite-init";
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import paginationCss from "../components/pagination/pagination.css?url";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TanstackDevtools } from "@/lib/tanstack/devtools/devtools";
import { ThemeProvider } from "@/lib/tanstack/router/theme-provider";
import type { QueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { PacerProvider } from "@tanstack/react-pacer";

interface MyRouterContext {
  queryClient: QueryClient;
  viewer?: TViewer;
  testValue?: string;
}

const searchparams = z.object({
  globalPage: z.number().optional(),
  globalSearch: z.string().optional(),
});

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: async ({ context }) => {
    const viewer = await context.queryClient.ensureQueryData(viewerqueryOptions);
    return { viewer: viewer.data };
  },
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Mzalendo",
        description:
          "Mzalendo is a hyperlocal food discovery platform connecting neighborhood kitchens with nearby customers.",
        keywords: "food, discovery, hyperlocal, neighborhood, kitchens, nearby customers",
        og: {
          title: "Mzalendo",
          description:
            "Mzalendo is a hyperlocal food discovery platform connecting neighborhood kitchens with nearby customers.",
          image: "https://mzalendo.app/og.png",
          url: "https://mzalendo.app",
          type: "website",
        },
        twitter: {
          card: "summary_large_image",
          image: "https://mzalendo.app/og.png",
        },
        facebook: {
          appId: "1234567890",
        },
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: paginationCss,
      },
    ],
  }),
  validateSearch: (search) => searchparams.parse(search),
  component: RootComponent,
  shellComponent: RootDocument,
});

function RootComponent() {
  const pglite = usePgliteInit();

  if (pglite.status === "error") {
    throw pglite.error;
  }

  return <Outlet />;
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PacerProvider>
          <ThemeProvider defaultTheme="system" storageKey="mzalendo.theme">
            <TooltipProvider>
              {children}
              <TanstackDevtools />
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </PacerProvider>
        <Scripts />
      </body>
    </html>
  );
}
