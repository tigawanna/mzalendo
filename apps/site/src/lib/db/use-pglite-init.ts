import { useEffect, useRef, useState } from "react";

type PgliteInitState =
  | { status: "idle" }
  | { status: "initializing" }
  | { status: "ready" }
  | { status: "error"; error: Error };

let _initPromise: Promise<void> | null = null;

function boot(): Promise<void> {
  if (_initPromise) return _initPromise;
  _initPromise = import("./seed-db").then(({ seedPgliteDb }) => seedPgliteDb());
  return _initPromise;
}

export function usePgliteInit(): PgliteInitState {
  const [state, setState] = useState<PgliteInitState>({ status: "idle" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    setState({ status: "initializing" });

    boot()
      .then(() => setState({ status: "ready" }))
      .catch((err) =>
        setState({
          status: "error",
          error: err instanceof Error ? err : new Error(String(err)),
        }),
      );
  }, []);

  return state;
}
