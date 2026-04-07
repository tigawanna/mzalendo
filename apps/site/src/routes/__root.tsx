import { viewerqueryOptions, type TViewer } from "@/data-access-layer/auth/viewer";
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import paginationCss from "../components/pagination/pagination.css?url";

import { CommandMenu } from "@/components/command-menu/command-menu";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TanstackDevtools } from "@/lib/tanstack/devtools/devtools";
import { ThemeProvider } from "@/lib/tanstack/router/theme-provider";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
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
  beforeLoad: async ({ context,serverContext }) => {
    const viewer = await context.queryClient.ensureQueryData(viewerqueryOptions);
    // console.log("beforeLoad root = ", viewer);
    console.log("== createRootRouteWithContext() serverContext.isServer= ", serverContext?.isServer);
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
  return <Outlet />;
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <HotkeysProvider>
          <PacerProvider>
            <ThemeProvider defaultTheme="system" storageKey="mzalendo.theme">
              <TooltipProvider>
              {children}
              <CommandMenu />
              <TanstackDevtools />
              <Toaster />
              </TooltipProvider>
            </ThemeProvider>
          </PacerProvider>
        </HotkeysProvider>
        <Scripts />
      </body>
    </html>
  );
}
