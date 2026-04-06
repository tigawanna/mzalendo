import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Loader } from "lucide-react";
import z from "zod";

const WardsPagedContainer = lazy(() => import("./-components/wards-paged-container"));

const searchParams = z.object({
  q: z.string().optional().default(""),
  county: z.string().optional(),
  constituency: z.string().optional(),
  page: z.coerce.number().optional().default(1),
  perPage: z.coerce.number().optional().default(50),
  sortBy: z.enum(["name", "county", "constituency", "wardCode"]).optional().default("name"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
});

export const Route = createFileRoute("/_public/wards/list")({
  component: RouteComponent,
  ssr: false,
  validateSearch: (search) => searchParams.parse(search),
});

function RouteComponent() {
  return (
    <div className="w-full h-full flex flex-col">
      <Suspense fallback={<Loader className="size-10 animate-spin" />}>
        <WardsPagedContainer />
      </Suspense>
    </div>
  );
}
