import type { Ward } from "@/utils/types/ward";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { viewerqueryOptions } from "@/data-access-layer/auth/viewer";
import { ChevronRight, PenLineIcon } from "lucide-react";

interface WardsTableProps {
  items: Ward[];
  startIndex?: number;
}

const HEADERS = [
  "ID",
  "Ward Name",
  "County",
  "Constituency",
  "Ward Code",
  "",
] as const;

export function WardsTable({ items, startIndex = 0 }: WardsTableProps) {
  const { data: viewer } = useQuery(viewerqueryOptions);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border/30 shadow-2xl">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border/20 bg-muted/30">
              {HEADERS.map((header) => (
                <th
                  key={header || "actions"}
                  className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-muted-foreground"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/15">
            {items.map((ward, idx) => {
              const rowNum = String(startIndex + idx + 1).padStart(4, "0");
              return (
                <tr key={ward.id} className="group transition-colors hover:bg-muted/20">
                  <td className="px-6 py-5 font-mono text-sm text-muted-foreground">
                    <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
                      #{rowNum}
                    </Link>
                  </td>
                  <td className="px-6 py-5 font-bold text-foreground transition-colors group-hover:text-primary">
                    <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
                      {ward.name}
                    </Link>
                  </td>
                  <td className="px-6 py-5">
                    <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                      {ward.county}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-muted-foreground">{ward.constituency}</td>
                  <td className="px-6 py-5 font-mono text-sm text-primary/80">{ward.wardCode}</td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {viewer?.data?.user && (
                        <Link
                          to="/suggestions/new"
                          search={{ targetType: "ward", targetId: ward.id, existingName: ward.name }}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          title="Suggest a change"
                        >
                          <PenLineIcon className="size-3.5" />
                        </Link>
                      )}
                      <Link
                        to="/wards/$wardId"
                        params={{ wardId: String(ward.id) }}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <ChevronRight className="size-5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
