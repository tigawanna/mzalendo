import { betterAuth } from "better-auth";
import { admin, jwt } from "better-auth/plugins";
import { ac, adminRole, moderatorRole, userRole } from "./permissions";

export function createAuth(env: CloudflareBindings) {
  const trustedOrigins = String(env.CORS_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return betterAuth({
    database: env.mzalendo,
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
