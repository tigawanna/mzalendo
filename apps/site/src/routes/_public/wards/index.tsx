import { createFileRoute } from "@tanstack/react-router";
import { WardsListView } from "./-components/wards-list-view";
import { z } from "zod";

const wardsSearchParams = z.object({
  search: z.string().optional(),
  county: z.string().optional(),
  constituency: z.string().optional(),
  sortBy: z.enum(["ward", "county", "constituency", "wardCode"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const Route = createFileRoute("/_public/wards/")({
  component: WardsPage,
  validateSearch: (search) => wardsSearchParams.parse(search),
  ssr: false,
});

function WardsPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <WardsListView />
    </div>
  );
}
