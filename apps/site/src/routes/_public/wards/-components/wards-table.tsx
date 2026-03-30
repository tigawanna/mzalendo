import type { Ward } from "@/utils/types/ward";

interface WardsTableProps {
  items: Ward[];
  currentPage: number;
  perPage: number;
}

const COLUMNS: { label: string; accessor: keyof Ward }[] = [
  { label: "Ward", accessor: "ward" },
  { label: "Ward Code", accessor: "wardCode" },
  { label: "County", accessor: "county" },
  { label: "Constituency", accessor: "constituency" },
  { label: "Sub-County", accessor: "subCounty" },
];

export function WardsTable({ items, currentPage, perPage }: WardsTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-base-300">
      <table className="table-zebra table w-full">
        <thead>
          <tr>
            <th>#</th>
            {COLUMNS.map((col) => (
              <th key={col.accessor}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((ward, idx) => (
            <tr key={ward.id} className="hover">
              <td className="text-base-content/50">
                {(currentPage - 1) * perPage + idx + 1}
              </td>
              {COLUMNS.map((col) => (
                <td key={`${ward.id}-${col.accessor}`}>{ward[col.accessor] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
