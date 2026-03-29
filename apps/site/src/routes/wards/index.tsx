import { createFileRoute } from "@tanstack/react-router";
import { useState, lazy, Suspense } from "react";
import { Map, List, Loader } from "lucide-react";
import { WardsListView } from "./-components/wards-list-view";

const WardsMapView = lazy(() =>
  import("./-components/wards-map-view").then((mod) => ({ default: mod.WardsMapView })),
);

type ViewMode = "map" | "list";

export const Route = createFileRoute("/wards/")({
  component: WardsPage,
  ssr:false,
});

function WardsPage() {
  const [view, setView] = useState<ViewMode>("map");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kenya Wards</h1>
          <p className="mt-1 text-base-content/60">
            Explore administrative wards across Kenya
          </p>
        </div>

        <div role="tablist" className="tabs tabs-box">
          <button
            type="button"
            role="tab"
            className={`tab gap-2 ${view === "map" ? "tab-active" : ""}`}
            onClick={() => setView("map")}
          >
            <Map className="size-4" />
            Map
          </button>
          <button
            type="button"
            role="tab"
            className={`tab gap-2 ${view === "list" ? "tab-active" : ""}`}
            onClick={() => setView("list")}
          >
            <List className="size-4" />
            List
          </button>
        </div>
      </div>

      {view === "map" ? (
        <Suspense
          fallback={
            <div className="flex h-[70vh] items-center justify-center">
              <Loader className="size-8 animate-spin text-primary" />
            </div>
          }
        >
          <WardsMapView />
        </Suspense>
      ) : (
        <WardsListView />
      )}
    </div>
  );
}
