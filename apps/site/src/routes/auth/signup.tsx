import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

const searchparams = z.object({
  returnTo: z.string().optional().catch("/"),
});

export const Route = createFileRoute("/auth/signup")({
  validateSearch: (search) => searchparams.parse(search),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/auth",
      search: { returnTo: search.returnTo ?? "/" },
    });
  },
});
