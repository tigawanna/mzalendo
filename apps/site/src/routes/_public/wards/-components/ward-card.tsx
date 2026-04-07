import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Ward } from "@/utils/types/ward";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { viewerqueryOptions } from "@/data-access-layer/auth/viewer";
import { ChevronRight, PenLineIcon } from "lucide-react";

interface WardCardProps {
  ward: Ward;
}

export function WardCard({ ward }: WardCardProps) {
  const { data: viewer } = useQuery(viewerqueryOptions);

  return (
    <div className="relative">
      <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
        <Card className="group gap-0 overflow-hidden rounded-2xl border-border/10 py-0 transition-colors hover:bg-muted/40">
          <CardHeader className="flex-row items-start justify-between gap-3 px-5 pt-5 pb-0">
            <CardTitle className="min-w-0 truncate text-lg font-bold tracking-tight">
              {ward.name}
            </CardTitle>
            <span className="shrink-0 rounded border border-primary/20 bg-primary/10 px-2 py-1 font-mono text-[10px] text-primary">
              {ward.wardCode}
            </span>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 px-5 pt-2 pb-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded bg-muted/50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {ward.county}
              </span>
              <span className="rounded bg-muted/50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {ward.constituency}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border/10 pt-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                  County
                </span>
                <span className="text-sm font-medium text-foreground/80">{ward.county}</span>
              </div>
              <span className="rounded-xl bg-primary p-2 text-primary-foreground shadow-lg transition-transform group-hover:scale-105 active:scale-95">
                <ChevronRight className="size-5" />
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>
      {viewer?.data?.user && (
        <Link
          to="/suggestions/new"
          search={{ targetType: "ward", targetId: ward.id, existingName: ward.name }}
          className="absolute top-3 right-14 z-10 rounded-md border bg-background/90 p-1.5 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:bg-accent hover:text-foreground"
          onClick={(e) => e.stopPropagation()}
          title="Suggest a change"
        >
          <PenLineIcon className="size-3.5" />
        </Link>
      )}
    </div>
  );
}
