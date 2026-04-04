import { drizzle } from "drizzle-orm/d1";

interface D1DrizzleInstanceParams {
  bindingName: D1Database;
}

export function getD1Client({ bindingName }: D1DrizzleInstanceParams) {
  return drizzle(bindingName);
}
