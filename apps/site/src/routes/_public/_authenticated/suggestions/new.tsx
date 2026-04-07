import { createFileRoute } from "@tanstack/react-router";
import { SuggestionForm } from "@/components/suggestions/SuggestionForm";
import { TARGET_TYPE_LABELS, type TargetType } from "@repo/isomorphic/suggestion-types";
import { z } from "zod";

export const suggestionSearchSchema = z.object({
  suggestionType: z.enum(["boundary_edit", "name_edit", "new_entity", "remove_entity", "leader_assignment"]).catch(undefined as never).optional(),
  targetType: z.enum(["county", "constituency", "ward", "governor", "mp", "mca"]).catch(undefined as never).optional(),
  targetId: z.coerce.number().positive().catch(undefined as never).optional(),
  existingName: z.string().optional(),
  reason: z.string().optional(),
  currentName: z.string().optional(),
  proposedName: z.string().optional(),
  parentId: z.coerce.number().positive().catch(undefined as never).optional(),
  proposedCode: z.string().optional(),
  leaderName: z.string().optional(),
  leaderEntityType: z.enum(["county", "constituency", "ward"]).catch(undefined as never).optional(),
  leaderEntityId: z.coerce.number().positive().catch(undefined as never).optional(),
  partyId: z.coerce.number().positive().catch(undefined as never).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});

export type SuggestionSearchParams = z.infer<typeof suggestionSearchSchema>;

export const Route = createFileRoute("/_public/_authenticated/suggestions/new")({
  component: NewSuggestionPage,
  validateSearch: (search) => suggestionSearchSchema.parse(search),
  ssr: false,
});

function NewSuggestionPage() {
  const search = Route.useSearch();

  const targetLabel = search.targetType
    ? TARGET_TYPE_LABELS[search.targetType as TargetType]
    : null;

  const heading = search.existingName && targetLabel
    ? `Suggest Changes to ${search.existingName} (${targetLabel})`
    : search.existingName
      ? `Suggest Changes to ${search.existingName}`
      : "Submit a Suggestion";

  const subtitle = search.existingName && targetLabel
    ? `Correct the name, fix the boundary, assign a leader, or flag an issue with this ${targetLabel.toLowerCase()}`
    : "Help improve our data by suggesting name corrections, boundary fixes, leader assignments, or removals";

  return (
    <div className="container mx-auto max-w-2xl space-y-6 overflow-auto py-8">
      <div>
        <h1 className="text-2xl font-bold">{heading}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <SuggestionForm />
    </div>
  );
}
