import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { z } from "zod";

const WardsList = lazy(() => import("./-components/wards-container"));

const searchParams = z.object({
  q: z.string().optional().default(""),
  county: z.string().optional(),
  constituency: z.string().optional(),
  cursor: z.string().optional(),
  direction: z.enum(["forward", "backward"]).optional().default("forward"),
  perPage: z.coerce.number().optional().default(50),
  sortBy: z.enum(["name", "county", "constituency", "wardCode", "distance"]).catch("name"),
  sortOrder: z.enum(["asc", "desc"]).catch("asc"),
});

export const Route = createFileRoute("/_public/wards/")({
  component: RouteComponent,
  ssr: false,
  validateSearch: (search) => searchParams.parse(search),
});

function RouteComponent() {
  return (
    <div className="w-full h-full flex flex-col px-4 py-4">
      <WardsList />
    </div>
  );
}
