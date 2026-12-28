import {
  getDiscordBotToken,
  getDiscordGuildId,
} from "@/features/auth/server/discord-config.server";
import {
  DISCORD_GAME_GUILD_ID,
  DISCORD_GAME_ROLE_MAPPINGS,
} from "@/features/game-membership/discord-role-proof";
import { createInflightDeduper, createTtlCache } from "@/lib/server-ttl-cache";

export interface PlayerRoleGame {
  slug: string;
  name: string;
  display_name: string;
}

/**
 * Fixed links for roles whose Discord name differs from the game's. Any other game is matched
 * by name. These are for display only: the membership mappings are reused as-is, and extra
 * roles stay here because adding one there would let it approve members.
 */
const LINKED_ROLES: readonly { roleId: string; slugs: readonly string[] }[] = [
  ...DISCORD_GAME_ROLE_MAPPINGS,
  { roleId: "1579884492540084234", slugs: ["petit-planet"] },
  // Named "Wayfinder" in Discord.
  { roleId: "1481221510101209138", slugs: ["guild-wars-2"] },
];

const TIMEOUT_MS = 4_000;
const CACHE_MS = 5 * 60_000;
/** After a failure, wait before asking Discord again so an outage is not hammered. */
const RETRY_MS = 60_000;

/** One cached, coalesced bot read. Resolves to null when Discord gives no usable answer. */
function createGuildReader<T>(path: string, parse: (body: unknown) => T | null) {
  const values = createTtlCache<T>(CACHE_MS);
  const failures = createTtlCache<true>(RETRY_MS);
  const deduper = createInflightDeduper<T | null>();

  async function request(): Promise<T | null> {
    const token = getDiscordBotToken();
    if (!token || getDiscordGuildId() !== DISCORD_GAME_GUILD_ID) return null;
    try {
      const response = await fetch(
        `https://discord.com/api/v10/guilds/${DISCORD_GAME_GUILD_ID}${path}`,
        {
          headers: {
            Authorization: `Bot ${token}`,
            "User-Agent": "BlackRoseArena (https://blackrose.asia, 1.0.0)",
          },
          signal: AbortSignal.timeout(TIMEOUT_MS),
        },
      );
      if (!response.ok) throw new Error(`status ${response.status}`);
      const value = parse(await response.json());
      if (value === null) throw new Error("invalid body");
      values.set(path, value);
      return value;
    } catch (error) {
      console.warn(
        `[games] Discord ${path} unavailable:`,
        error instanceof Error ? error.message : "unknown error",
      );
      failures.set(path, true);
      return null;
    }
  }

  return async (): Promise<T | null> =>
    values.get(path) ?? (failures.get(path) ? null : deduper.run(path, request));
}

/** Totals for every role in one request; no member is ever listed. */
const readRoleCounts = createGuildReader("/roles/member-counts", (body) =>
  body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null,
);

/** Ignores case, spaces, punctuation and emoji: "🎮 Once-Human" and "Once Human" are equal. */
function nameKey(value: unknown): string {
  return typeof value === "string" ? value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") : "";
}

/** Role IDs by name. Bot-owned roles are skipped. */
const readRolesByName = createGuildReader("/roles", (body) => {
  if (!Array.isArray(body)) return null;
  const roles = new Map<string, string[]>();
  for (const role of body as { id?: unknown; name?: unknown; managed?: unknown }[]) {
    const key = nameKey(role?.name);
    if (!key || typeof role.id !== "string" || role.managed === true) continue;
    roles.set(key, [...(roles.get(key) ?? []), role.id]);
  }
  return roles;
});

/**
 * The Discord role for a game: a fixed link, or the only role sharing its name, display name
 * or slug. Several candidates means no match, because a wrong total is worse than none.
 */
export async function findPlayerRole(game: PlayerRoleGame): Promise<string | null> {
  const linked = LINKED_ROLES.find((entry) => entry.slugs.includes(game.slug));
  if (linked) return linked.roleId;
  const roles = await readRolesByName();
  const keys = [game.name, game.display_name, game.slug].map(nameKey);
  const matches = new Set(keys.flatMap((key) => roles?.get(key) ?? []));
  return matches.size === 1 ? [...matches][0] : null;
}

/** How many people hold a role, or null when Discord cannot say. */
export async function countRoleMembers(roleId: string): Promise<number | null> {
  const count = (await readRoleCounts())?.[roleId];
  return typeof count === "number" && Number.isInteger(count) && count >= 0 ? count : null;
}
