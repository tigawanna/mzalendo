import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "./-components/public-sidebar/PublicLayout";
import { public_routes } from "./-components/public-sidebar/public_routes";

export const Route = createFileRoute("/_public")({
  component: PublicShell,
});

function PublicShell() {
  return <PublicLayout sidebarRoutes={public_routes} sidebarLabel="Explore" />;
}
