import { useEffect, useState } from "react";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools, type TanStackDevtoolsReactPlugin } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { hotkeysDevtoolsPlugin } from "@tanstack/react-hotkeys-devtools";
export function TanstackDevtools() {
  const [plugins, setPlugins] = useState<TanStackDevtoolsReactPlugin[] | null>(null);

  useEffect(() => {
    void import("@tanstack/react-pacer-devtools").then(({ pacerDevtoolsPlugin }) => {
      setPlugins([
        {
          name: "Tanstack Router",
          render: <TanStackRouterDevtoolsPanel />,
        },
        {
          name: "Tanstack Query",
          render: <ReactQueryDevtoolsPanel />,
        },
        pacerDevtoolsPlugin(),
        hotkeysDevtoolsPlugin(),
      ]);
    });
  }, []);

  if (!plugins) {
    return null;
  }

  return (
    <TanStackDevtools
      config={{
        position: "bottom-right",
      }}
      plugins={plugins}
    />
  );
}
