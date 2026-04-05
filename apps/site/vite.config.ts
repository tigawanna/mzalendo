import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "url";
import { defineConfig } from "vite-plus";
import type { Plugin } from "vite-plus";

const pgliteReplCssPath = fileURLToPath(
  new URL("./node_modules/@electric-sql/pglite-repl/dist/style.css", import.meta.url),
);

function pgliteReplCssPlugin(): Plugin {
  const PREFIX = "@electric-sql/pglite-repl/dist/style.css";
  return {
    name: "resolve-pglite-repl-css",
    enforce: "pre",
    resolveId(id) {
      if (id.startsWith(PREFIX)) {
        return pgliteReplCssPath + id.slice(PREFIX.length);
      }
    },
  };
}

const config = defineConfig({
  server: {
    host: "::",
  },
  ssr: {
    optimizeDeps: {
      exclude: ["@tanstack/devtools-utils", "@tanstack/pacer-devtools", "solid-js", "solid-js/web"],
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@api": fileURLToPath(new URL("../api/src", import.meta.url)),
    },
    tsconfigPaths: true,
  },
  plugins: [
    pgliteReplCssPlugin(),
    devtools(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    tanstackStart({
      router: {
        routeToken: "layout",
      },
    }),
    viteReact({
      babel: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
  ],
});

export default config;
