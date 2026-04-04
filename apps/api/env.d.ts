type EnvVariables = import("./src/env-variables").EnvVariables;

interface CloudflareBindings extends EnvVariables, Cloudflare.Env {}
