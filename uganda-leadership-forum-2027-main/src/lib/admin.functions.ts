import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const ADMIN_PAGE_SIZE = 50;

const listInput = z.object({
  q: z.string().trim().max(100).default(""),
  page: z.number().int().min(1).max(100000).default(1),
});

const SEARCH_COLUMNS = [
  "first_name",
  "last_name",
  "email",
  "phone",
  "country",
  "city",
  "organisation",
] as const;

export type AdminRegistration = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  organisation: string;
  created_at: string;
};

export type RegistrationList = {
  authorized: boolean;
  rows: AdminRegistration[];
  total: number;
  page: number;
  pageSize: number;
};

/** Pre-registrations, newest first. Any signed-in account can read the list. */
export const listRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => listInput.parse(d ?? {}))
  .handler(async ({ data, context }): Promise<RegistrationList> => {
    const ownerEmail = "otienoobiero19@gmail.com";
    const claimsEmail =
      typeof context.claims.email === "string" ? context.claims.email.toLowerCase() : "";
    if (claimsEmail === ownerEmail) {
      const from = (data.page - 1) * ADMIN_PAGE_SIZE;
      let ownerQuery = context.supabase
        .from("registrations")
        .select("id, first_name, last_name, email, phone, country, city, organisation, created_at", {
          count: "exact",
        })
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + ADMIN_PAGE_SIZE - 1);
      const term = data.q.replace(/[^\p{L}\p{N}@.+\- ]/gu, " ").replace(/\s+/g, " ").trim();
      if (term) {
        ownerQuery = ownerQuery.or(SEARCH_COLUMNS.map((column) => `${column}.ilike.%${term}%`).join(","));
      }
      const { data: rows, count, error } = await ownerQuery;
      if (error) {
        if (error.code === "PGRST103") {
          return { authorized: true, rows: [], total: 0, page: data.page, pageSize: ADMIN_PAGE_SIZE };
        }
        console.error("admin registrations read failed", error.code);
        throw new Error("Could not load pre-registrations");
      }
      return {
        authorized: true,
        rows: rows ?? [],
        total: count ?? 0,
        page: data.page,
        pageSize: ADMIN_PAGE_SIZE,
      };
    }

    const { data: approved, error: accessError } = await context.supabase.rpc("is_approved_admin", {
      _user_id: context.userId,
    });
    if (accessError) {
      console.error("admin access check failed", accessError.code);
      throw new Error("Could not check access");
    }
    if (!approved) {
      return { authorized: false, rows: [], total: 0, page: data.page, pageSize: ADMIN_PAGE_SIZE };
    }

    const from = (data.page - 1) * ADMIN_PAGE_SIZE;
    let query = context.supabase
      .from("registrations")
      .select("id, first_name, last_name, email, phone, country, city, organisation, created_at", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + ADMIN_PAGE_SIZE - 1);

    // Keep only characters that are safe inside a filter list (no commas, brackets or wildcards).
    const term = data.q.replace(/[^\p{L}\p{N}@.+\- ]/gu, " ").replace(/\s+/g, " ").trim();
    if (term) {
      query = query.or(SEARCH_COLUMNS.map((column) => `${column}.ilike.%${term}%`).join(","));
    }

    const { data: rows, count, error } = await query;
    if (error) {
      // PGRST103: the page asked for is past the end of the list.
      if (error.code === "PGRST103") {
        return { authorized: true, rows: [], total: 0, page: data.page, pageSize: ADMIN_PAGE_SIZE };
      }
      console.error("admin registrations read failed", error.code);
      throw new Error("Could not load pre-registrations");
    }
    return {
      authorized: true,
      rows: rows ?? [],
      total: count ?? 0,
      page: data.page,
      pageSize: ADMIN_PAGE_SIZE,
    };
  });
