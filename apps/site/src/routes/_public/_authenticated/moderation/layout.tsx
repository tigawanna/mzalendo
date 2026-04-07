import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

const MODERATOR_ROLES: string[] = ["admin", "moderator"];

export const Route = createFileRoute("/_public/_authenticated/moderation")({
  component: ModerationLayout,
  beforeLoad: async ({ context }) => {
    const role = context.viewer?.user?.role ?? "user";
    if (!MODERATOR_ROLES.includes(role)) {
      throw redirect({ to: "/" });
    }
  },
});

function ModerationLayout() {
  return <Outlet />;
}
