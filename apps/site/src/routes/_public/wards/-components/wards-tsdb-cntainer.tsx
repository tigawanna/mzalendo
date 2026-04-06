// import { Button } from "@/components/ui/button";
// import {
//   Empty,
//   EmptyContent,
//   EmptyDescription,
//   EmptyHeader,
//   EmptyMedia,
//   EmptyTitle,
// } from "@/components/ui/empty";
// import { wardsCollection } from "@/data-access-layer/wards/wards-collection";
// import { count, ilike, or, Query } from "@tanstack/db";
// import { useLiveQuery } from "@tanstack/react-db";
// import { useNavigate, useSearch } from "@tanstack/react-router";
// import { Loader, SearchX } from "lucide-react";
// import ResponsivePagination from "react-responsive-pagination";
// import { CURSOR_SORT_OPTIONS, WardsFilters } from "./ward-filters";
// import { WardCard } from "./ward-card";
// import { WardsHeader } from "./wards-header";
// import { WardsTable } from "./wards-table";

// export default function WardsTsDBContainer() {
//   const wardsSearch = useSearch({ from: "/_public/wards/" });
//   const navigate = useNavigate({ from: "/wards/" });

//   const searchPattern = `%${wardsSearch.q}%`;
//   const offset = (wardsSearch.page - 1) * wardsSearch.perPage;

//   const filteredQuery = new Query()
//     .from({ wards: wardsCollection })
//     .where(({ wards }) =>
//       or(
//         ilike(wards.name, searchPattern),
//         ilike(wards.county, searchPattern),
//         ilike(wards.constituency, searchPattern),
//         ilike(wards.wardCode, searchPattern),
//       ),
//     )
//     .orderBy(({ wards }) => wards[wardsSearch.sortBy], wardsSearch.sortOrder);

//   const { data, isLoading } = useLiveQuery(
//     (q) =>
//       q
//         .from({ w: filteredQuery })
//         .orderBy(({ w }) => w[wardsSearch.sortBy], wardsSearch.sortOrder)
//         .limit(wardsSearch.perPage)
//         .offset(offset),
//     [wardsSearch.q, wardsSearch.sortBy, wardsSearch.sortOrder, wardsSearch.page, wardsSearch.perPage],
//   );

//   const { data: countData } = useLiveQuery(
//     (q) => q.from({ w: filteredQuery }).select(({ w }) => ({ total: count(w.id) })),
//     [wardsSearch.q],
//   );

//   const totalItems = countData?.[0]?.total ?? 0;
//   const totalPages = Math.ceil(totalItems / wardsSearch.perPage);
//   // const currentPage = Math.min(wardsSearch.page, Math.max(totalPages, 1));
//   if (isLoading) {
//     return (
//       <PageWrapper totalPages={totalPages}>
//         <div className="flex flex- min-h-[70vh] overflow-hidden items-center justify-center h-full w-full">
//           <Loader className="size-8 animate-spin text-primary" />
//         </div>
//       </PageWrapper>
//     );
//   }
//   if (data.length === 0) {
//     return (
//       <PageWrapper totalPages={totalPages}>
//         <div className="flex flex-col items-center justify-center h-full w-full">
//           <Empty className="my-8 bg-base-200 rounded-2xl max-w-[60%] max-h-[40%]">
//             <EmptyHeader>
//               <EmptyMedia variant="icon">
//                 <SearchX />
//               </EmptyMedia>
//               <EmptyTitle>No wards found</EmptyTitle>
//               <EmptyDescription>
//                 {wardsSearch.q
//                   ? `Nothing matched "${wardsSearch.q}". Try broadening your search or adjusting the sort.`
//                   : "No wards match the current filters."}
//               </EmptyDescription>
//             </EmptyHeader>
//             {wardsSearch.q && (
//               <EmptyContent className="flex-row justify-center gap-2">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => navigate({ search: { ...wardsSearch, q: "", page: 1 } })}>
//                   Clear search
//                 </Button>
//               </EmptyContent>
//             )}
//           </Empty>
//         </div>
//       </PageWrapper>
//     );
//   }
//   return (
//     <PageWrapper totalPages={totalPages} totalItems={totalItems}>
//       <div className="w-full flex flex-col gap-6">
//         <div className="hidden md:block">
//           <WardsTable items={data} startIndex={offset} />
//         </div>

//         <div className="flex flex-col gap-4 md:hidden">
//           {data.map((ward) => (
//             <WardCard key={ward.id} ward={ward} />
//           ))}
//         </div>

//         <p className="text-center text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground md:text-left md:text-sm">
//           Showing{" "}
//           <span className="font-semibold text-foreground">
//             {offset + 1}–{Math.min(offset + wardsSearch.perPage, totalItems)}
//           </span>{" "}
//           of <span className="font-semibold text-foreground">{totalItems.toLocaleString()}</span>{" "}
//           wards
//         </p>
//       </div>
//     </PageWrapper>
//   );
// }

// interface PageWrapperProps {
//   children: React.ReactNode;
//   totalPages?: number;
//   totalItems?: number;
// }

// function PageWrapper({ children, totalPages, totalItems }: PageWrapperProps) {
//   const wardsSearch = useSearch({ from: "/_public/wards/" });
//   const navigate = useNavigate({ from: "/wards/" });

//   function handleSearchChange(updates: { q?: string; sortBy?: string; sortOrder?: string }) {
//     navigate({
//       search: {
//         ...wardsSearch,
//         ...updates,
//         cursor: undefined,
//         direction: "forward",
//       } as typeof wardsSearch,
//     });
//   }

//   return (
//     <div className="flex w-full h-full min-h-0 flex-col gap-4">
//       <div className="shrink-0 w-full flex flex-col gap-2">
//         <div className="hidden md:block">
//           <WardsHeader totalItems={totalItems} />
//         </div>
//         <WardsFilters
//           q={wardsSearch.q ?? ""}
//           sortBy={wardsSearch.sortBy}
//           sortOrder={wardsSearch.sortOrder}
//           sortOptions={CURSOR_SORT_OPTIONS}
//           onSearchChange={handleSearchChange}
//         />
//       </div>
//       <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
//       {totalPages != null && totalPages > 1 && (
//         <div className="shrink-0 flex min-w-0 w-full items-center justify-center max-w-[70%] mx-auto py-2">
//           <ResponsivePagination
//             current={wardsSearch.page}
//             total={totalPages}
//             onPageChange={(page) => navigate({ search: { ...wardsSearch, page } })}
//           />
//         </div>
//       )}
//     </div>
//   );
// }


export function WardsTsDBContainer(){
  return <div className="w-full h-full flex flex-col items-center justify-center">
    <h1>Wards TsDB Container use the above commented 0ut code</h1>
  </div>;
}
