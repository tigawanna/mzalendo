import { lazy, Suspense } from "react";

const BoundaryDiffInner = lazy(() =>
  import("./BoundaryDiff").then((m) => ({ default: m.BoundaryDiff })),
);

interface LazyBoundaryDiffProps {
  currentGeojson?: string | null;
  proposedGeojson?: string | null;
  className?: string;
}

export function BoundaryDiff(props: LazyBoundaryDiffProps) {
  return (
    <Suspense
      fallback={
        <div className={`flex h-[400px] items-center justify-center rounded-md border bg-muted ${props.className ?? ""}`}>
          Loading map...
        </div>
      }
    >
      <BoundaryDiffInner {...props} />
    </Suspense>
  );
}
