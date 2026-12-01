"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

// Admin writes go straight from the browser to Supabase, so the cached public pages never
// hear about them. The editor calls this after each save to rebuild them on the next visit.
export async function refreshSite(accessToken: string) {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false },
    },
  );
  // same check as admin-shell: RLS only returns the caller's own admins row
  const { data } = await db.from("admins").select("user_id").maybeSingle();
  if (data) revalidatePath("/", "layout");
}
