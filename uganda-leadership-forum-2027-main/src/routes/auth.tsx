import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/forum/Photo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · Uganda Leadership Forum 2027" },
      { name: "description", content: "Sign in to open the Uganda Leadership Forum 2027 dashboard." },
      { property: "og:title", content: "Sign in · Uganda Leadership Forum 2027" },
      { property: "og:description", content: "Sign in to open the Uganda Leadership Forum 2027 dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-[18px]">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function authErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "The request couldn't be completed. Please try again.";
  if (/email rate limit exceeded|rate limit/i.test(error.message)) {
    return "Email sending limit reached. Wait a few minutes, then try again or use Sign in with Google.";
  }
  if (/invalid login credentials|invalid credentials/i.test(error.message)) {
    return "Gmail or password is incorrect.";
  }
  return error.message;
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in (or just returned from the sign-in provider): go straight to the list.
  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data.session) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const signInWithGoogle = async () => {
    setError(null);
    setPending(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) {
      setError(`Sign-in didn't complete: ${authErrorMessage(error)}`);
      setPending(false);
    }
  };

  const submitEmailAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setPending(true);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password && mode !== "forgot") {
      setError("Enter your Gmail address and password.");
      setPending(false);
      return;
    }
    if (!/^[^\s@]+@gmail\.com$/i.test(cleanEmail)) {
      setError("Enter a valid Gmail address.");
      setPending(false);
      return;
    }

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      });
      setPending(false);
      if (error) {
        setError(`Could not send a reset email: ${authErrorMessage(error)}`);
      } else {
        setNotice("Password reset instructions have been sent to your Gmail.");
      }
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setPending(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    setPending(false);
    if (error) {
      setError(authErrorMessage(error));
    } else {
      void navigate({ to: "/admin", replace: true });
    }
  };

  return (
    <main className="relative isolate flex min-h-svh items-center justify-center bg-background px-5 py-12">
      <div aria-hidden="true" className="topo absolute inset-0 -z-10" />
      <div className="shadow-panel w-full max-w-sm rounded-2xl border border-line border-t-4 border-t-gold bg-card p-7 sm:p-8">
        <Logo className="h-10" />
        <h1 className="display mt-7 text-2xl font-bold">
          {mode === "forgot" ? "Forgot password" : "Sign in"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in to view the pre-registration list.
        </p>

        {mode === "forgot" ? (
          <form onSubmit={submitEmailAuth} className="mt-6 grid gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="forgot-email" className="text-sm font-medium">Gmail address</label>
              <Input id="forgot-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" autoComplete="email" required />
            </div>
            <Button type="submit" disabled={pending}>Send reset link</Button>
          </form>
        ) : (
          <form onSubmit={submitEmailAuth} className="mt-6 grid gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="auth-email" className="text-sm font-medium">Gmail address</label>
              <Input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" autoComplete="email" required />
            </div>
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="text-sm font-medium">Password</label>
                {mode === "signin" ? (
                  <button type="button" className="text-xs text-gold hover:underline" onClick={() => { setMode("forgot"); setError(null); setNotice(null); }}>
                    Forgot password?
                  </button>
                ) : null}
              </div>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                  required
                  className="pr-10"
                />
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
            <Button type="submit" disabled={pending}>
              {pending ? "Please wait..." : "Sign in"}
            </Button>
          </form>
        )}

        {mode === "forgot" ? (
          <button type="button" className="mt-3 text-sm text-gold underline-offset-4 hover:underline" onClick={() => { setMode("signin"); setError(null); setNotice(null); }}>
            ← Back to sign in
          </button>
        ) : null}

        {mode !== "forgot" ? (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-line" />
              <span>or</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => void signInWithGoogle()}
              className="btn-google h-9 w-full gap-2 rounded-lg px-3 text-xs"
            >
              <GoogleLogo />
              Sign in with Google
            </Button>
          </>
        ) : null}

        {error ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="mt-4 text-sm text-gold">{notice}</p>
        ) : null}

        <p className="mt-7 text-sm text-muted-foreground">
          <Link to="/" className="text-gold underline-offset-4 hover:underline">
            ← Back to the forum page
          </Link>
        </p>
      </div>
    </main>
  );
}
