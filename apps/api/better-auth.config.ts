import * as dotenv from "dotenv";
dotenv.config({ path: ".dev.vars" });

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, jwt } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./src/db/schema/index";
import { ac, adminRole, moderatorRole, userRole } from "./src/lib/permissions";

const db = drizzle(process.env.DATABASE_URL!, { schema });

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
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
