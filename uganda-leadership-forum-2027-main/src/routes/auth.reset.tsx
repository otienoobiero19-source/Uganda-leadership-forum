import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/forum/Photo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/reset")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && !data.session) void navigate({ to: "/auth", replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const resetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) {
      setError("Could not update the password. Request another reset link.");
    } else {
      void navigate({ to: "/auth", replace: true });
    }
  };

  return (
    <main className="relative isolate flex min-h-svh items-center justify-center bg-background px-5 py-12">
      <div aria-hidden="true" className="topo absolute inset-0 -z-10" />
      <div className="shadow-panel w-full max-w-sm rounded-2xl border border-line border-t-4 border-t-gold bg-card p-7 sm:p-8">
        <Logo className="h-10" />
        <h1 className="display mt-7 text-2xl font-bold">Set new password</h1>
        <form onSubmit={resetPassword} className="mt-6 grid gap-4">
          <div className="grid gap-1.5">
            <label htmlFor="new-password" className="text-sm font-medium">New password</label>
            <div className="relative">
              <Input id="new-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required className="pr-10" />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>
          </div>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Update password"}</Button>
        </form>
        {error ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
        <p className="mt-7 text-sm text-muted-foreground">
          <Link to="/auth" className="text-gold underline-offset-4 hover:underline">← Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
