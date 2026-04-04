import { z } from "zod";
import { createMiddleware } from "hono/factory";

const envSchema = z.object({
  IS_DEV: z.coerce.boolean().default(false),
  DATABASE_URL: z.url(),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:3040")
    .transform((v) =>
      v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
});

export type EnvVariables = z.infer<typeof envSchema>;

export const envGuard = createMiddleware<{
  Bindings: CloudflareBindings;
}>(async (c, next) => {
  const result = envSchema.safeParse(c.env);
  if (!result.success) {
    console.error(
      "Invalid environment variables:",
      z.prettifyError(result.error),
    );
    return c.json(
      {
        error:
          "Something went wrong : Contact support if the problem persists",
      },
      500,
    );
  }
  await next();
});
