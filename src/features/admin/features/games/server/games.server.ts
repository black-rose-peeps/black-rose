import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  assertTrustedOrigin,
  requireAdminSession,
} from "@/features/auth/server/trusted-session.server";
import { requireUuid } from "@/features/game-membership/rules";
import { parseCreateGameInput, parseUpdateGameInput } from "../utils/game-input";
import type {
  CreateGameInput,
  Game,
  GameGuild,
  GameRole,
  UpdateGameInput,
} from "../services/games.service";

async function adminClient() {
  assertTrustedOrigin();
  await requireAdminSession();
  return getSupabaseAdmin();
}

export async function createGame(value: CreateGameInput): Promise<Game> {
  const client = await adminClient();
  const input = parseCreateGameInput(value);
  let sortOrder = input.sort_order;
  if (sortOrder === undefined) {
    const { data, error } = await client
      .from("games")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);
    if (error) throw new Error(error.message);
    sortOrder = data?.length ? Number(data[0].sort_order) + 1 : 0;
  }
  const { data, error } = await client
    .from("games")
    .insert({
      ...input,
      identity_group: input.identity_group || null,
      identity_field_label: input.identity_field_label || null,
      identity_field_placeholder: input.identity_field_placeholder || null,
      identity_helper_text: input.identity_helper_text || null,
      accent_class: input.accent_class || "from-white/10 via-white/5 to-transparent",
      tournament_header_image: input.tournament_header_image || null,
      icon: input.icon || null,
      is_active: input.is_active ?? true,
      sort_order: sortOrder,
      profile_field_config: input.profile_field_config ?? {},
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Game;
}

export async function updateGame(id: string, value: UpdateGameInput): Promise<Game> {
  const client = await adminClient();
  requireUuid(id, "gameId");
  const input = parseUpdateGameInput(value);
  const { data, error } = await client.from("games").update(input).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  return data as Game;
}

export async function deleteGame(id: string): Promise<void> {
  const client = await adminClient();
  requireUuid(id, "gameId");
  for (const table of [
    "tournaments",
    "teams",
    "member_game_profiles",
    "game_memberships",
    "game_membership_events",
  ]) {
    const { data, error } = await client.from(table).select("game_id").eq("game_id", id).limit(1);
    if (error) throw new Error(error.message);
    if (data?.length)
      throw new Error(
        "This game is still referenced. Deactivate it instead to preserve saved profiles, rosters and history.",
      );
  }
  const { error } = await client.from("games").delete().eq("id", id);
  if (error?.code === "23503")
    throw new Error("This game is still referenced. Deactivate it instead.");
  if (error) throw new Error(error.message);
}

export async function addGameRole(gameId: string, roleName: string): Promise<GameRole> {
  const client = await adminClient();
  requireUuid(gameId, "gameId");
  if (
    typeof roleName !== "string" ||
    !roleName.trim() ||
    roleName.length > 160 ||
    /[\r\n\t]/.test(roleName)
  )
    throw new Error("Enter a valid role name of at most 160 characters.");
  const { data, error } = await client
    .from("game_roles")
    .insert({ game_id: gameId, role_name: roleName.trim(), is_active: true })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as GameRole;
}

export async function removeGameRole(roleId: string): Promise<void> {
  const client = await adminClient();
  requireUuid(roleId, "roleId");
  const retire = async () => {
    const { error } = await client.from("game_roles").update({ is_active: false }).eq("id", roleId);
    if (error) throw new Error(error.message);
  };
  const { data, error } = await client
    .from("member_game_profiles")
    .select("role_id")
    .eq("role_id", roleId)
    .limit(1);
  if (error) throw new Error(error.message);
  if (data?.length) return retire();
  const removed = await client.from("game_roles").delete().eq("id", roleId);
  // A concurrent profile save may have referenced the role after the preflight.
  if (removed.error?.code === "23503") return retire();
  if (removed.error) throw new Error(removed.error.message);
}

// ── Guilds ──────────────────────────────────────────────────────────────────

function guildText(value: unknown, label: string): string {
  if (typeof value !== "string" || !value.trim() || value.length > 100 || /[\r\n\t]/.test(value))
    throw new Error(`Enter a valid ${label} of at most 100 characters.`);
  return value.trim();
}

function guildError(error: { code?: string; message: string }): never {
  if (error.code === "23505") throw new Error("This game already has a guild with that name.");
  throw new Error(error.message);
}

export async function addGameGuild(
  gameId: string,
  name: string,
  applyName: string,
): Promise<GameGuild> {
  const client = await adminClient();
  requireUuid(gameId, "gameId");
  const cleanName = guildText(name, "guild name");
  const cleanApplyName = guildText(applyName, "apply name");

  const { data: last, error: lastError } = await client
    .from("game_guilds")
    .select("sort_order")
    .eq("game_id", gameId)
    .order("sort_order", { ascending: false })
    .limit(1);
  if (lastError) throw new Error(lastError.message);
  const sortOrder = last?.length ? Number(last[0].sort_order) + 1 : 0;

  const { data, error } = await client
    .from("game_guilds")
    .insert({
      game_id: gameId,
      name: cleanName,
      apply_name: cleanApplyName,
      sort_order: sortOrder,
      is_active: true,
    })
    .select()
    .single();
  if (error) guildError(error);
  return data as GameGuild;
}

export async function updateGameGuild(
  guildId: string,
  input: { name?: string; apply_name?: string; is_active?: boolean },
): Promise<GameGuild> {
  const client = await adminClient();
  requireUuid(guildId, "guildId");
  const update: { name?: string; apply_name?: string; is_active?: boolean } = {};
  if (input.name !== undefined) update.name = guildText(input.name, "guild name");
  if (input.apply_name !== undefined) update.apply_name = guildText(input.apply_name, "apply name");
  if (input.is_active !== undefined) {
    if (typeof input.is_active !== "boolean") throw new Error("Invalid active flag.");
    update.is_active = input.is_active;
  }
  if (Object.keys(update).length === 0) throw new Error("Nothing to update.");

  const { data, error } = await client
    .from("game_guilds")
    .update(update)
    .eq("id", guildId)
    .select()
    .single();
  if (error) guildError(error);
  return data as GameGuild;
}

export async function removeGameGuild(guildId: string): Promise<void> {
  const client = await adminClient();
  requireUuid(guildId, "guildId");
  const { error } = await client.from("game_guilds").delete().eq("id", guildId);
  if (error) throw new Error(error.message);
}

export async function reorderGameGuilds(gameId: string, orderedIds: string[]): Promise<void> {
  const client = await adminClient();
  requireUuid(gameId, "gameId");
  if (!Array.isArray(orderedIds) || orderedIds.length > 100)
    throw new Error("Invalid guild order.");
  const ids = orderedIds.map((id) => requireUuid(id, "guildId"));
  if (new Set(ids).size !== ids.length) throw new Error("Invalid guild order.");

  // Every id must belong to this game.
  const { data, error } = await client.from("game_guilds").select("id").eq("game_id", gameId);
  if (error) throw new Error(error.message);
  const owned = new Set((data ?? []).map((row: { id: string }) => row.id));
  if (ids.some((id) => !owned.has(id)))
    throw new Error("One or more guilds do not belong to this game.");

  const results = await Promise.all(
    ids.map((id, index) =>
      client.from("game_guilds").update({ sort_order: index }).eq("id", id).eq("game_id", gameId),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);
}
