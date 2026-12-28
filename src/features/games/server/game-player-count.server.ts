import { getSupabaseAdmin } from "@/lib/supabase-admin";

/**
 * Accepted members of one active game. Membership rows are service-role only, so public
 * pages receive this number and never the member IDs behind it.
 */
export async function countAcceptedPlayers(gameId: string): Promise<number> {
  const { count, error } = await getSupabaseAdmin()
    .from("game_memberships")
    .select("game_id, games!inner(is_active)", { count: "exact", head: true })
    .eq("game_id", gameId)
    .eq("status", "accepted")
    .eq("games.is_active", true);
  if (error) throw new Error("Could not load the player count.");
  return count ?? 0;
}
