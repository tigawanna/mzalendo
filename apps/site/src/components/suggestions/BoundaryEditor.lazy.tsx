import { lazy, Suspense } from "react";

const BoundaryEditorInner = lazy(() =>
  import("./BoundaryEditor").then((m) => ({ default: m.BoundaryEditor })),
);

interface LazyBoundaryEditorProps {
  existingGeojson?: string | null;
  onGeometryChange: (geojson: string | null) => void;
  className?: string;
}

export function BoundaryEditor(props: LazyBoundaryEditorProps) {
  return (
    <Suspense
      fallback={
        <div className={`flex h-[400px] items-center justify-center rounded-md border bg-muted ${props.className ?? ""}`}>
          Loading map...
        </div>
      }
    >
      <BoundaryEditorInner {...props} />
    </Suspense>
  );
}
