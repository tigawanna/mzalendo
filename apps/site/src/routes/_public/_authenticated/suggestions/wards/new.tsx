import { createFileRoute, Link } from "@tanstack/react-router";
import { WardSuggestionForm } from "@/components/ward-suggestions/WardSuggestionForm";
import { z } from "zod";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

const searchParams = z.object({
  wardId: z.coerce.number().positive(),
  wardName: z.string().min(1),
});

export const Route = createFileRoute("/_public/_authenticated/suggestions/wards/new")({
  component: NewWardSuggestionPage,
  validateSearch: (search) => searchParams.parse(search),
  ssr: false,
});

function NewWardSuggestionPage() {
  const { wardId, wardName } = Route.useSearch();

  if (!wardId || !wardName) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="size-8 text-warning" />
        <p className="text-muted-foreground">
          Navigate to a ward first, then use the "Suggest a Change" button.
        </p>
        <Button variant="default" size="sm" asChild>
          <Link to="/wards/list" search={{ q: "", page: 1, perPage: 50, sortBy: "name", sortOrder: "asc" }}>Browse wards</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container w-full space-y-6 overflow-auto py-8">
      <div>
        <h1 className="text-2xl font-bold">
          Suggest Changes to {wardName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Propose a name correction, boundary fix, or both
        </p>
      </div>

      <WardSuggestionForm wardId={wardId} wardName={wardName} />
    </div>
  );
}
