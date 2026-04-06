import type { EvlogVariables } from "evlog/hono";

export type AppEnv = { Bindings: CloudflareBindings } & EvlogVariables;
