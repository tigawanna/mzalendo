import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";

import { lazy, Suspense } from "react";


const WardTsdb = lazy(() => import("./-components/ward-tsdb"))

export const Route = createFileRoute("/_public/wards/list")({
  component: RouteComponent,
  ssr: false,
});

function RouteComponent() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <Suspense fallback={<Loader className="size-10 animate-spin" />}>
        <WardTsdb />
      </Suspense>
    </div>
  );
}
