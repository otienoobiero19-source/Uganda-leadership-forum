import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const isRecovery = params.get("type") === "recovery" || hashParams.get("type") === "recovery";
    const settle = (sessionPresent: boolean) => {
      if (cancelled) return;
      if (isRecovery && sessionPresent) {
        void navigate({ to: "/auth/reset", replace: true });
      } else {
        void navigate({ to: sessionPresent ? "/admin" : "/auth", replace: true });
      }
    };

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "PASSWORD_RECOVERY" || event === "USER_UPDATED") {
        settle(Boolean(session));
      }
    });
    void supabase.auth.getSession().then(({ data }) => settle(Boolean(data.session)));

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-5">
      <p className="text-sm text-muted-foreground">Completing sign-in...</p>
    </main>
  );
}
