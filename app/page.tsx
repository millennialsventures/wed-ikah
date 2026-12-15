import type { Viewport } from "next";
import Invitation from "@/components/Invitation";
import { supabase } from "@/lib/supabase";
import type { WishRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { data, error } = await supabase
    .from("rsvp_ikah_wishes")
    .select("id, name, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load rsvp_ikah_wishes:", error.message);
  }
  const wishes: WishRow[] = data ?? [];

  return <Invitation wishes={wishes} />;
}
