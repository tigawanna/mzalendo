import type { EvlogVariables } from "evlog/hono";

export interface SessionData {
  user: {
    id: string;
    name: string;
    email: string;
    role: string | null;
    image: string | null;
    [key: string]: unknown;
  };
  session: {
    id: string;
    userId: string;
    [key: string]: unknown;
  };
}

export type AppEnv = { Bindings: CloudflareBindings; Variables: { session: SessionData } } & EvlogVariables;
