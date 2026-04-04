type EnvVariables = import("./src/env-variables").EnvVariables;

interface CloudflareBindings extends EnvVariables, Cloudflare.Env {
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
}
