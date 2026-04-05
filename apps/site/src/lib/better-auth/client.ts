import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { envVariables } from "../env";

export const authClient = createAuthClient({
  baseURL: envVariables.VITE_API_URL,
  plugins: [adminClient()],
});

export type BetterAuthSession = typeof authClient.$Infer.Session;
export type BetterAuthUserRoles = "admin" | "moderator" | "user";

export const userRoles: BetterAuthUserRoles[] = ["admin", "moderator", "user"];
