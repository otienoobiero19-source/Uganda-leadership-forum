import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { registrationSchema } from "./registration-schema";
import type { Database } from "@/integrations/supabase/types";

// `website` is a hidden field real visitors leave empty.
const submitSchema = registrationSchema.extend({ website: z.string().max(200).default("") });

export type RegisterResult = { ok: true } | { ok: false; reason: "duplicate" | "error" };

export const registerForForum = createServerFn({ method: "POST" })
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data }): Promise<RegisterResult> => {
    const { website, ...fields } = data;
    const id = crypto.randomUUID();
    const supabaseUrl = process.env["SUPABASE_URL"];
    const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!supabaseUrl || !supabaseKey) {
      console.error("registration insert blocked: missing Supabase public configuration");
      return { ok: false, reason: "error" };
    }
    const publicClient = createClient<Database>(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await publicClient.from("registrations").insert({ id, ...fields });
    if (error) {
      // 23505 = the email is already on the list (unique, case-insensitive).
      if (error.code === "23505") return { ok: false, reason: "duplicate" };
      console.error("registration insert failed", error.code);
      return { ok: false, reason: "error" };
    }
    if (website) return { ok: true }; // likely a bot: stored, not emailed

    const { notifyOwner } = await import("@lovable.dev/email-js");
    const result = await notifyOwner(
      {
        subject: "New pre-registration: Uganda Leadership Forum 2027",
        text: [
          `Name: ${fields.first_name} ${fields.last_name}`,
          `Email: ${fields.email}`,
          `Phone: ${fields.phone}`,
          `Country: ${fields.country}`,
          `City: ${fields.city}`,
          `University or organisation: ${fields.organisation}`,
        ].join("\n"),
        replyTo: fields.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `registration-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true };
  });
