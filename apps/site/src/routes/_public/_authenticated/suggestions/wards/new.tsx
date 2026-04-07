import { createFileRoute } from "@tanstack/react-router";
import { WardSuggestionForm } from "@/components/ward-suggestions/WardSuggestionForm";
import { z } from "zod";
import type { WardSuggestionType } from "@repo/isomorphic/suggestion-types";

const searchParams = z.object({
  wardId: z.coerce.number().positive().optional(),
  wardName: z.string().optional(),
  type: z.string().optional(),
});

export const Route = createFileRoute("/_public/_authenticated/suggestions/wards/new")({
  component: NewWardSuggestionPage,
  validateSearch: (search) => searchParams.parse(search),
});

function NewWardSuggestionPage() {
  const search = Route.useSearch();

  return (
    <div className="container w-full space-y-6 py-8 overflow-auto">
      <div>
        <h1 className="text-2xl font-bold">Submit a Ward Suggestion</h1>
        <p className="text-sm text-muted-foreground">
          Suggest name corrections, boundary changes, new wards, or ward removals
        </p>
      </div>

      <WardSuggestionForm
        defaultWardId={search.wardId}
        defaultWardName={search.wardName}
        defaultSuggestionType={search.type as WardSuggestionType | undefined}
      />
    </div>
  );
}
