import type { Ward } from "@/utils/types/ward";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

interface WardsTableProps {
  items: Ward[];
  currentPage: number;
  perPage: number;
}

const HEADERS = [
  "ID",
  "Ward Name",
  "County",
  "Constituency",
  "Sub-County",
  "Ward Code",
  "",
] as const;

export function WardsTable({ items, currentPage, perPage }: WardsTableProps) {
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
              const rowNum = String((currentPage - 1) * perPage + idx + 1).padStart(4, "0");
              return (
                <tr key={ward.id} className="group transition-colors hover:bg-muted/20">
                  <td className="px-6 py-5 font-mono text-sm text-muted-foreground">
                    <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
                      #{rowNum}
                    </Link>
                  </td>
                  <td className="px-6 py-5 font-bold text-foreground transition-colors group-hover:text-primary">
                    <Link to="/wards/$wardId" params={{ wardId: String(ward.id) }}>
                      {ward.ward}
                    </Link>
                  </td>
                  <td className="px-6 py-5">
                    <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                      {ward.county}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-muted-foreground">{ward.constituency}</td>
                  <td className="px-6 py-5 text-muted-foreground">{ward.subCounty ?? "—"}</td>
                  <td className="px-6 py-5 font-mono text-sm text-primary/80">{ward.wardCode}</td>
                  <td className="px-6 py-5 text-right">
                    <Link
                      to="/wards/$wardId"
                      params={{ wardId: String(ward.id) }}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <ChevronRight className="size-5" />
                    </Link>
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
