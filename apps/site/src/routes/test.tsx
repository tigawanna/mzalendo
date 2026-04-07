import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/test")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="w-full h-full min-h-screen flex flex-col items-center justify-center">
      Hello
      <h1 className="text-2xl font-bold">Testing auth</h1>
      <Link to="/profile">Profile</Link>
    </div>
  );
}
