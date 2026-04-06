import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, jwt } from "better-auth/plugins";
import { getDrizzleInstance } from "@api/db/pg/client";
import * as schema from "@api/db/schema/auth-schema";
import { ac, adminRole, moderatorRole, userRole } from "./permissions";

export function createAuth(env: CloudflareBindings) {
  const trustedOrigins = String(env.CORS_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const db = getDrizzleInstance({
    dburl: env.DATABASE_URL,
    is_dev: env.IS_DEV === "true",
  });

  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins,
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },
    plugins: [
      admin({
        ac,
        roles: {
          admin: adminRole,
          moderator: moderatorRole,
          user: userRole,
        },
        defaultRole: "user",
      }),
      jwt(),
    ],
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;
