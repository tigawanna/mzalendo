import { RouterNotFoundComponent } from "@/lib/tanstack/router/RouterNotFoundComponent";
import { RouterPendingComponent } from "@/lib/tanstack/router/RouterPendingComponent";
import { RouterErrorComponent } from "@/lib/tanstack/router/routerErrorComponent";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { DashboardLayout } from "./-components/dashoboard-sidebar/DashboardLayout";
import { getDashboardRoutes } from "./-components/dashoboard-sidebar/dashboard_routes";
import { viewerMiddleware } from "@/data-access-layer/auth/viewer";

export const Route = createFileRoute("/_dashboard")({
  pendingComponent: () => <RouterPendingComponent />,
  notFoundComponent: () => <RouterNotFoundComponent />,
  errorComponent: ({ error }) => <RouterErrorComponent error={error} />,
  server: {
    middleware: [viewerMiddleware],
  },
  component: DashboardShell,
  beforeLoad: async ({ context, location }) => {
    console.log("beforeLoad server side location = ", context);
    if (!context.viewer?.user) {
      throw redirect({ to: "/auth", search: { returnTo: location.pathname } });
    }
  },
  head: () => ({
    meta: [
      {
        title: "Mzalendo | Dashboard",
        description: "Your dashboard",
      },
    ],
  }),
});

function DashboardShell() {
  const dashboard_routes = getDashboardRoutes(false);
  return <DashboardLayout sidebarRoutes={dashboard_routes} sidebarLabel="Menu" />;
}
