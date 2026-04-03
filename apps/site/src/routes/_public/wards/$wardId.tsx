import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { lazy, Suspense } from "react";

const WardDetailView = lazy(() =>
  import("./-components/ward-detail-view").then((mod) => ({
    default: mod.WardDetailView,
  })),
);

export const Route = createFileRoute("/_public/wards/$wardId")({
  component: RouteComponent,
  ssr: false,
});

function RouteComponent() {
  const { wardId } = Route.useParams();

  return (
    <div className="flex h-full w-full flex-col overflow-auto">
      <Suspense
        fallback={
          <div className="flex h-[70vh] items-center justify-center">
            <Loader className="size-8 animate-spin text-primary" />
          </div>
        }
      >
        <WardDetailView wardId={Number(wardId)} />
      </Suspense>
    </div>
  );
}
