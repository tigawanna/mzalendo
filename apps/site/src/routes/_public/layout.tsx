import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "./-components/public-sidebar/PublicLayout";
import { protected_routes, moderator_routes } from "./-components/public-sidebar/protected_routes";
import { public_routes } from "./-components/public-sidebar/public_routes";

export const Route = createFileRoute("/_public")({
  component: PublicShell,
});

function PublicShell() {
  return (
    <PublicLayout
      sidebarRoutes={public_routes}
      sidebarLabel="Explore"
      protectedRoutes={protected_routes}
      protectedLabel="Account"
      moderatorRoutes={moderator_routes}
      moderatorLabel="Moderation"
    />
  );
}
