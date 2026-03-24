import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { OrgList } from "./-components/OrgList";

export const Route = createFileRoute("/_dashboard/kitchens/")({
  component: KitchensListPage,
  validateSearch: z.object({
    sq: z.string().optional().catch(undefined),
    sortBy: z.string().optional(),
    sortDirection: z.enum(["asc", "desc"]).optional(),
  }),
  ssr: "data-only",
});

function KitchensListPage() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <OrgList />
    </div>
  );
}
