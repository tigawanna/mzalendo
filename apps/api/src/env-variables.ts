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
});

export type EnvVariables = z.infer<typeof envSchema>;

export const envGuard = createMiddleware<{
  Bindings: CloudflareBindings;
}>(async (c, next) => {
  const result = envSchema.safeParse(c.env);
  if (!result.success) {
    console.error("Invalid environment variables:", z.prettifyError(result.error));
    return c.json({ error: "Something went wrong : Contact support if the problem persists" }, 500);
  }
  await next();
});
