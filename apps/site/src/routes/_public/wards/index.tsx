import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";

import { lazy, Suspense } from "react";
import z from "zod";

const WardTsdb = lazy(() => import("./-components/wards-cntainer"));

const searchParams = z.object({
  q: z.string().optional().default(""),
  county: z.string().optional(),
  constituency: z.string().optional(),
  page: z.coerce.number().optional().default(1),
  perPage: z.coerce.number().optional().default(24),
  sortBy: z.enum(["ward", "county", "constituency", "wardCode"]).optional().default("ward"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
});

export const Route = createFileRoute("/_public/wards/")({
  component: RouteComponent,
  ssr: false,
  validateSearch: (search) => searchParams.parse(search),
});

function RouteComponent() {
  return (
    <div className="w-full h-full flex flex-col">
      <Suspense fallback={<Loader className="size-10 animate-spin" />}>
        <WardTsdb />
      </Suspense>
    </div>
  );
}
