import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createTtlCache } from "@/lib/server-ttl-cache";
import { countRoleMembers, findPlayerRole } from "./discord-player-roles.server";

const PAGE_SIZE = 1000;
/** Only active games are cached, so arbitrary IDs cannot grow it. */
const totalCache = createTtlCache<number>(60_000);

type IdPage = PromiseLike<{ data: unknown[] | null; error: unknown }>;

async function addIds(
  ids: Set<string>,
  column: "member_id" | "user_id",
  readPage: (from: number, to: number) => IdPage,
): Promise<void> {
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await readPage(from, from + PAGE_SIZE - 1);
    if (error) throw new Error("Could not load the player count.");
    for (const row of (data ?? []) as Record<string, unknown>[]) ids.add(String(row[column]));
    if ((data?.length ?? 0) < PAGE_SIZE) return;
  }
}

/** Accepted members plus anyone on a team, each person once. IDs never leave the server. */
async function countWebsitePlayers(gameId: string): Promise<number> {
  const client = getSupabaseAdmin();
  const ids = new Set<string>();
  await Promise.all([
    addIds(ids, "member_id", (from, to) =>
      client
        .from("game_memberships")
        .select("member_id")
        .eq("game_id", gameId)
        .eq("status", "accepted")
        .order("member_id")
        .range(from, to),
    ),
    addIds(ids, "user_id", (from, to) =>
      client
        .from("team_members")
        .select("user_id, teams!inner(game_id)")
        .eq("teams.game_id", gameId)
        .in("status", ["captain", "active"])
        .order("id")
        .range(from, to),
    ),
  ]);
  return ids.size;
}

/**
 * Public player total for one active game. Most people are in both Discord and the website,
 * so the larger figure is used: adding them together would count the same person twice.
 */
export async function countGamePlayers(gameId: string): Promise<number> {
  const cached = totalCache.get(gameId);
  if (cached !== undefined) return cached;

  const { data: game, error } = await getSupabaseAdmin()
    .from("games")
    .select("slug, name, display_name, is_active")
    .eq("id", gameId)
    .maybeSingle();
  if (error) throw new Error("Could not load the player count.");
  // Owner's rule: a game gets a player count only once it has its own Discord role.
  const roleId = game?.is_active ? await findPlayerRole(game) : null;
  if (!roleId) return 0;

  const [website, discord] = await Promise.all([
    countWebsitePlayers(gameId),
    countRoleMembers(roleId),
  ]);
  const total = Math.max(website, discord ?? 0);
  totalCache.set(gameId, total);
  return total;
}
