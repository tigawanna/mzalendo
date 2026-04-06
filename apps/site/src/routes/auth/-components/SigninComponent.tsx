import { authClient } from "@/lib/better-auth/client";
import { useState } from "react";
import { toast } from "sonner";
import { Route } from "../index";
import { GoogleIcon } from "./GoogleIcon";

export function SigninComponent() {
  const { returnTo } = Route.useSearch();
  const [isPending, setIsPending] = useState(false);

  async function handleGoogleSignIn() {
    setIsPending(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // callbackURL: "/dashboard",
        callbackURL: `${window.location.origin}${returnTo || "/dashboard"}`,
      });
      if (error) throw error;
    } catch (err) {
      setIsPending(false);
      toast.error("Sign in failed", {
        description: err instanceof Error ? err.message : "Could not sign in with Google",
        duration: 10_000,
      });
    }
  }

  return (
    <div className="flex h-full w-full items-center justify-evenly gap-2 p-5">
      <img src="/logo.svg" alt="logo" className="hidden w-[30%] object-cover md:flex" />

      <div className="flex h-full w-[90%] flex-col items-center justify-center gap-8 rounded-lg p-[2%] md:w-[70%] lg:w-[40%]">
        <div className="flex flex-col items-center gap-3">
          <h1 className="text-4xl font-bold">Welcome to Mzalendo</h1>
          <p className="text-base-content/60 text-center text-sm">
            Sign in to access your dashboard, submit data about your county, and track your
            representatives.
          </p>
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={handleGoogleSignIn}
          className="btn btn-outline btn-lg w-full max-w-sm gap-3 rounded-xl border-base-content/20 text-base font-medium hover:bg-base-200"
        >
          {isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <GoogleIcon className="size-5" />
          )}
          Continue with Google
        </button>

        <p className="text-base-content/40 max-w-sm text-center text-xs">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
