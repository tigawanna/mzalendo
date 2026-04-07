import { createFileRoute } from "@tanstack/react-router";
import { SuggestionForm } from "@/components/suggestions/SuggestionForm";
import { z } from "zod";
import type { SuggestionType, TargetType } from "@repo/isomorphic/suggestion-types";

const searchParams = z.object({
  targetType: z.string().optional(),
  targetId: z.coerce.number().positive().optional(),
  type: z.string().optional(),
  existingName: z.string().optional(),
});

export const Route = createFileRoute("/_public/_authenticated/suggestions/new")({
  component: NewSuggestionPage,
  validateSearch: (search) => searchParams.parse(search),
});

function NewSuggestionPage() {
  const search = Route.useSearch();

  return (
    <div className="container mx-auto max-w-2xl space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold">Submit a Suggestion</h1>
        <p className="text-sm text-muted-foreground">
          Help improve our data by suggesting corrections, additions, or removals
        </p>
      </div>

      <SuggestionForm
        defaultTargetType={search.targetType as TargetType | undefined}
        defaultTargetId={search.targetId}
        defaultSuggestionType={search.type as SuggestionType | undefined}
        existingName={search.existingName}
      />
    </div>
  );
}
