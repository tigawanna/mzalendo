import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Ward } from "@/utils/types/ward";
import { MapPin, Building2, Landmark } from "lucide-react";

interface WardCardProps {
  ward: Ward;
  index: number;
}

const DETAIL_FIELDS: {
  label: string;
  accessor: keyof Ward;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { label: "County", accessor: "county", icon: MapPin },
  { label: "Constituency", accessor: "constituency", icon: Landmark },
  { label: "Sub-County", accessor: "subCounty", icon: Building2 },
];

export function WardCard({ ward, index }: WardCardProps) {
  return (
    <Card className="gap-0 py-0 transition-colors hover:bg-base-300/40">
      <CardHeader className="flex-row items-baseline gap-2 px-3 pt-3 pb-0">
        <span className="text-muted-foreground/50 text-[0.65rem] font-semibold tabular-nums leading-none tracking-tight">
          {index}
        </span>
        <CardTitle className="min-w-0 flex-1 truncate text-sm tracking-tight">
          {ward.ward}
        </CardTitle>
        <span className="shrink-0 rounded bg-base-300/60 px-1.5 py-0.5 text-[0.6rem] font-medium tabular-nums text-muted-foreground">
          {ward.wardCode}
        </span>
      </CardHeader>
      <CardContent className="px-3 pt-1.5 pb-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
          {DETAIL_FIELDS.map(({ accessor, icon: Icon }) => {
            const value = ward[accessor];
            if (!value) return null;
            return (
              <span
                key={accessor}
                className="flex items-center gap-1 text-[0.7rem] text-muted-foreground"
              >
                <Icon className="size-2.5 shrink-0 opacity-60" />
                <span>{value}</span>
              </span>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
