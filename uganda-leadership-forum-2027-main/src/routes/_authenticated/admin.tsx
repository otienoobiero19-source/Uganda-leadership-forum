import { useEffect, useState, type FormEvent } from "react";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Download, LogOut, Search } from "lucide-react";
import { z } from "zod";
import { Logo } from "@/components/forum/Photo";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { listRegistrations } from "@/lib/admin.functions";

const searchSchema = z.object({
  q: z.string().optional(),
  page: z.number().int().default(1).catch(1),
});

const registrationsQuery = (q: string, page: number) =>
  queryOptions({
    queryKey: ["admin", "registrations", q, page],
    queryFn: () => listRegistrations({ data: { q, page } }),
  });

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q ?? "", page: Math.max(1, search.page) }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(registrationsQuery(deps.q, deps.page)),
  head: () => ({
    meta: [
      { title: "Pre-registrations · Uganda Leadership Forum 2027" },
      { name: "description", content: "Admin list of pre-registrations for the Uganda Leadership Forum 2027." },
      { property: "og:title", content: "Pre-registrations · Uganda Leadership Forum 2027" },
      { property: "og:description", content: "Admin list of pre-registrations for the Uganda Leadership Forum 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
  errorComponent: AdminError,
  notFoundComponent: () => <Shell>Page not found.</Shell>,
});

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };
}

function Shell({ children }: { children: React.ReactNode }) {
  const { user } = Route.useRouteContext();
  const signOut = useSignOut();
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-line bg-card">
        <div className="safe-x mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
          <Link to="/" aria-label="Back to the forum page" className="min-w-0">
            <Logo className="h-9 object-contain object-left" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-56 truncate text-sm text-muted-foreground sm:block">
              {user.email}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="safe-x mx-auto w-full max-w-7xl py-8 sm:py-10">{children}</main>
    </div>
  );
}

function AdminError({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <Shell>
      <h1 className="display text-2xl font-bold">The list couldn&rsquo;t be loaded</h1>
      <p className="mt-2 text-sm text-muted-foreground">Please check your connection and try again.</p>
      <Button
        type="button"
        className="mt-5"
        onClick={() => {
          void router.invalidate().then(() => reset());
        }}
      >
        Try again
      </Button>
    </Shell>
  );
}

function AdminPage() {
  const { q, page } = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const { data } = useSuspenseQuery(registrationsQuery(q, page));
  const [term, setTerm] = useState(q);
  const [owner, setOwner] = useState(false);
  const [pendingAdmins, setPendingAdmins] = useState<Array<{ user_id: string; email: string; created_at: string }>>([]);

  useEffect(() => {
    if (!data.authorized) return;
    let cancelled = false;
    const loadOwnerControls = async () => {
      const { data: ownerResult } = await supabase.rpc("is_owner", {
        _user_id: (await supabase.auth.getUser()).data.user?.id,
      });
      if (cancelled) return;
      setOwner(Boolean(ownerResult));
      if (ownerResult) {
        const { data: rows } = await supabase
          .from("admin_access")
          .select("user_id,email,created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false });
        if (!cancelled) setPendingAdmins((rows ?? []) as Array<{ user_id: string; email: string; created_at: string }>);
      }
    };
    void loadOwnerControls();
    return () => {
      cancelled = true;
    };
  }, [data.authorized]);

  const reviewAdmin = async (userId: string, approved: boolean) => {
    await supabase.rpc(approved ? "approve_admin" : "reject_admin", { _user_id: userId });
    const { data: rows } = await supabase
      .from("admin_access")
      .select("user_id,email,created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    setPendingAdmins((rows ?? []) as Array<{ user_id: string; email: string; created_at: string }>);
  };
  if (!data.authorized) {
    return (
      <Shell>
        <h1 className="display text-2xl font-bold">Admin access pending</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Your account is signed in but is waiting for approval from the owner admin.
        </p>
        <Button type="button" variant="outline" className="mt-5" onClick={() => void router.invalidate()}>
          Refresh access
        </Button>
      </Shell>
    );
  }

  const { rows, total, pageSize } = data;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  const pageSearch = (n: number) => (q ? { q, page: n } : { page: n });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const next = term.trim();
    void navigate({ search: next ? { q: next, page: 1 } : { page: 1 } });
  };

  const csvEscape = (value: unknown) =>
    `"${String(value ?? "").replace(/"/g, '""').replace(/[\r\n]+/g, " ")}"`;
  const csvLines = [
    ["First name", "Last name", "Email", "Phone", "Country", "City", "University or organisation", "Registered"].join(","),
    ...rows.map((row) =>
      [
        row.first_name,
        row.last_name,
        row.email,
        row.phone,
        row.country,
        row.city,
        row.organisation,
        row.created_at ? DATE_FORMAT.format(new Date(row.created_at)) : "",
      ].map(csvEscape).join(","),
    ),
  ];
  const csvDataUrl = `data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(csvLines.join("\r\n"))}`;

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow text-xs text-gold">Uganda Leadership Forum 2027</p>
          <h1 className="display mt-2 text-3xl font-bold">Pre-registrations</h1>
          <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
            <span className="display text-lg font-bold text-foreground">{total}</span>{" "}
            {q ? `matching “${q}”` : total === 1 ? "person registered" : "people registered"}
          </p>
        </div>
        <div className="flex w-full max-w-xl flex-wrap justify-end gap-2">
          <form onSubmit={onSearch} role="search" className="flex min-w-0 flex-1 gap-2">
            <label htmlFor="admin-search" className="sr-only">
              Search pre-registrations
            </label>
            <input
              id="admin-search"
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search name, email, city…"
              maxLength={100}
              className="field min-w-0 py-2 text-sm"
            />
            <Button type="submit" className="h-auto shrink-0">
              <Search aria-hidden="true" />
              Search
            </Button>
          </form>
          <Button
            asChild
            variant="outline"
            className={rows.length === 0 ? "pointer-events-none opacity-50" : ""}
          >
            <a
              href={csvDataUrl}
              download={`uganda-leadership-2027-registrations-${new Date().toISOString().slice(0, 10)}.csv`}
              aria-disabled={rows.length === 0}
            >
            <Download aria-hidden="true" />
              Download CSV
            </a>
          </Button>
        </div>
      </div>

      {owner ? (
        <section className="mt-7 rounded-xl border border-line bg-card p-5" aria-labelledby="pending-admin-title">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-xs text-gold">Owner controls</p>
              <h2 id="pending-admin-title" className="display mt-1 text-xl font-bold">Pending admin approvals</h2>
            </div>
            <span className="text-sm text-muted-foreground">{pendingAdmins.length}</span>
          </div>
          {pendingAdmins.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No accounts are waiting for approval.</p>
          ) : (
            <div className="mt-4 grid gap-2">
              {pendingAdmins.map((admin) => (
                <div key={admin.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{admin.email}</p>
                    <p className="text-xs text-muted-foreground">Requested {new Date(admin.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" onClick={() => void reviewAdmin(admin.user_id, true)}>Approve</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => void reviewAdmin(admin.user_id, false)}>Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      <div className="mt-7 overflow-hidden rounded-xl border border-line bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>First name</TableHead>
              <TableHead>Last name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>City</TableHead>
              <TableHead>University or organisation</TableHead>
              <TableHead>Registered</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  {q ? "No pre-registrations match that search." : "No pre-registrations yet."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap font-medium">{row.first_name}</TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{row.last_name}</TableCell>
                  <TableCell>
                    <a href={`mailto:${row.email}`} className="text-gold underline-offset-4 hover:underline">
                      {row.email}
                    </a>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{row.phone}</TableCell>
                  <TableCell>{row.country}</TableCell>
                  <TableCell>{row.city}</TableCell>
                  <TableCell>{row.organisation}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {DATE_FORMAT.format(new Date(row.created_at))}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {total > 0 ? (
        <nav aria-label="Pages" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">
            Showing {first}–{last} of {total}
          </p>
          {pages > 1 ? (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className={page <= 1 ? "pointer-events-none opacity-50" : ""}>
                <Link to="/admin" search={pageSearch(Math.max(1, page - 1))} aria-disabled={page <= 1}>
                  Previous
                </Link>
              </Button>
              <span className="text-muted-foreground">
                Page {page} of {pages}
              </span>
              <Button asChild variant="outline" size="sm" className={page >= pages ? "pointer-events-none opacity-50" : ""}>
                <Link to="/admin" search={pageSearch(Math.min(pages, page + 1))} aria-disabled={page >= pages}>
                  Next
                </Link>
              </Button>
            </div>
          ) : null}
        </nav>
      ) : null}
    </Shell>
  );
}
