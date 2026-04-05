import { pgliteClient } from "@/lib/db/db";
import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import replCss from "@electric-sql/pglite-repl/dist/style.css?inline";

const LazyRepl = lazy(() => import("@electric-sql/pglite-repl").then((m) => ({ default: m.Repl })));

export const Route = createFileRoute("/_public/dev/")({
  component: DevReplPage,
  ssr: false,
});

function DevReplPage() {
  return (
    <div className="flex h-screen w-full flex-col">
      <style dangerouslySetInnerHTML={{ __html: replCss }} />
      <div className="flex items-center justify-between border-b px-4 py-2">
        <h1 className="text-sm font-semibold">PGlite REPL</h1>
        <span className="text-xs text-muted-foreground">Dev only — local browser DB</span>
      </div>
      <div className="min-h-0 max-h-[70vh] flex-1">
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Loading REPL...
            </div>
          }
        >
          <LazyRepl pg={pgliteClient} border={false} theme="auto" />
        </Suspense>
      </div>
    </div>
  );
}
