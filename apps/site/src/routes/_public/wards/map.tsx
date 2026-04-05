import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { lazy, Suspense } from "react";

const WardsMapView = lazy(() =>
  import("./-components/wards-map-view").then((mod) => ({ default: mod.WardsMapView })),
);

export const Route = createFileRoute("/_public/wards/map")({
  component: RouteComponent,
  ssr: false,
});

function RouteComponent() {
  return (
    <div className="flex h-full w-full flex-col overflow-auto">
      <Suspense
        fallback={
          <div className="flex h-[70vh] items-center justify-center">
            <Loader className="size-8 animate-spin text-primary" />
          </div>
        }
      >
        <WardsMapView />
      </Suspense>
    </div>
  );
}
