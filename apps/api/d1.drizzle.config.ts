import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/d1/schema/*",
  out: "./src/db/d1/drizzle/migrations",
  dbCredentials: {
    url: ".wrangler/state/v3/d1/miniflare-D1DatabaseObject/6704c972567ce3d4beaf9f89af26be6eda6840e6a3655c01d79768feb5324c35.sqlite",
  },
});
