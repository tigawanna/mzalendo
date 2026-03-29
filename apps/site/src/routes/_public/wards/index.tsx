import { createFileRoute } from "@tanstack/react-router";
import { WardsListView } from "./-components/wards-list-view";

export const Route = createFileRoute("/_public/wards/")({
  component: WardsPage,
  ssr: false,
});

function WardsPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <WardsListView />
    </div>
  );
}
