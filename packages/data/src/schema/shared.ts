import { customType } from "drizzle-orm/pg-core";

export const multiPolygon = customType<{ data: string }>({
  dataType() {
    return "geometry(MultiPolygon, 4326)";
  },
});
