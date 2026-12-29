"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function GoogleLoginButton({ nextPath = "/admin" }: { nextPath?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        nextPath
      )}`;

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (oauthError) {
        setError(oauthError.message);
        setLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to start Google sign-in."
      );
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl fest-border bg-lime px-5 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-void fest-shadow-sm transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-75"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Redirecting to Google...</span>
          </>
        ) : (
          <span>Sign in with Google</span>
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="rounded-xl fest-border bg-pink/15 px-3.5 py-2 text-xs font-bold text-ink"
        >
          {error}
        </p>
      )}
    </div>
  );
}
