import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MEMBER_READ_QUERY_OPTIONS } from "@/features/member/queries/member-query-options";
import {
  getGames,
  getActiveGames,
  getGameById,
  getGameBySlug,
  getGamesWithRoles,
  getGamesWithGuilds,
  getGameGuilds,
  createGame,
  updateGame,
  deleteGame,
  addGameRole,
  removeGameRole,
  getGameRoles,
  addGameGuild,
  updateGameGuild,
  removeGameGuild,
  reorderGameGuilds,
  type CreateGameInput,
  type UpdateGameInput,
} from "../services/games.service";

export const GAMES_QUERY_KEY = ["games"] as const;
export const ACTIVE_GAMES_QUERY_KEY = ["games", "active"] as const;
export const GAME_QUERY_KEY = (id: string) => ["games", id] as const;
export const GAME_SLUG_QUERY_KEY = (slug: string) => ["games", "slug", slug] as const;
export const GAMES_WITH_ROLES_QUERY_KEY = ["games", "with-roles"] as const;
export const GAMES_WITH_GUILDS_QUERY_KEY = ["games", "with-guilds"] as const;
export const GAME_ROLES_QUERY_KEY = (gameId: string) => ["games", gameId, "roles"] as const;
export const GAME_GUILDS_QUERY_KEY = (gameId: string) => ["games", gameId, "guilds"] as const;
const MEMBER_GAME_WORKSPACE_QUERY_KEY = ["my-game-workspace"] as const;

export function useGames() {
  return useQuery({
    queryKey: GAMES_QUERY_KEY,
    queryFn: getGames,
    staleTime: 30 * 60 * 1000, // 30 minutes - cache with long TTL
  });
}

export function useGamesWithGuilds() {
  return useQuery({
    queryKey: GAMES_WITH_GUILDS_QUERY_KEY,
    queryFn: getGamesWithGuilds,
    ...MEMBER_READ_QUERY_OPTIONS,
  });
}

export function useActiveGames() {
  return useQuery({
    queryKey: ACTIVE_GAMES_QUERY_KEY,
    queryFn: getActiveGames,
    ...MEMBER_READ_QUERY_OPTIONS,
  });
}

export function useGameById(id: string) {
  return useQuery({
    queryKey: GAME_QUERY_KEY(id),
    queryFn: () => getGameById(id),
    enabled: !!id,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useGameBySlug(slug: string) {
  return useQuery({
    queryKey: GAME_SLUG_QUERY_KEY(slug),
    queryFn: () => getGameBySlug(slug),
    enabled: !!slug,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useGamesWithRoles() {
  return useQuery({
    queryKey: GAMES_WITH_ROLES_QUERY_KEY,
    queryFn: getGamesWithRoles,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useGameRoles(gameId: string) {
  return useQuery({
    queryKey: GAME_ROLES_QUERY_KEY(gameId),
    queryFn: () => getGameRoles(gameId),
    enabled: !!gameId,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useGameGuilds(gameId: string) {
  return useQuery({
    queryKey: GAME_GUILDS_QUERY_KEY(gameId),
    queryFn: () => getGameGuilds(gameId),
    enabled: !!gameId,
    staleTime: 0,
  });
}

export function useCreateGame() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateGameInput) => createGame(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ACTIVE_GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_ROLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_GUILDS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBER_GAME_WORKSPACE_QUERY_KEY });
    },
  });
}

export function useUpdateGame() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateGameInput }) => updateGame(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ACTIVE_GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAME_QUERY_KEY(id) });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_ROLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_GUILDS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBER_GAME_WORKSPACE_QUERY_KEY });
    },
  });
}

export function useDeleteGame() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteGame(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ACTIVE_GAMES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_ROLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_GUILDS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBER_GAME_WORKSPACE_QUERY_KEY });
    },
  });
}

export function useAddGameRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ gameId, roleName }: { gameId: string; roleName: string }) =>
      addGameRole(gameId, roleName),
    onSuccess: (_, { gameId }) => {
      queryClient.invalidateQueries({ queryKey: GAME_ROLES_QUERY_KEY(gameId) });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_ROLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBER_GAME_WORKSPACE_QUERY_KEY });
    },
  });
}

export function useRemoveGameRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ gameId, roleId }: { gameId: string; roleId: string }) => removeGameRole(roleId),
    onSuccess: (_, { gameId }) => {
      queryClient.invalidateQueries({ queryKey: GAME_ROLES_QUERY_KEY(gameId) });
      queryClient.invalidateQueries({ queryKey: GAMES_WITH_ROLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBER_GAME_WORKSPACE_QUERY_KEY });
    },
  });
}

// ── Guild mutations ─────────────────────────────────────────────────────────

function useInvalidateGuilds() {
  const queryClient = useQueryClient();
  return (gameId?: string) => {
    queryClient.invalidateQueries({ queryKey: GAMES_WITH_GUILDS_QUERY_KEY });
    if (gameId) queryClient.invalidateQueries({ queryKey: GAME_GUILDS_QUERY_KEY(gameId) });
  };
}

export function useAddGameGuild() {
  const invalidate = useInvalidateGuilds();
  return useMutation({
    mutationFn: ({
      gameId,
      name,
      applyName,
    }: {
      gameId: string;
      name: string;
      applyName: string;
    }) => addGameGuild(gameId, name, applyName),
    onSuccess: (_, { gameId }) => invalidate(gameId),
  });
}

export function useUpdateGameGuild() {
  const invalidate = useInvalidateGuilds();
  return useMutation({
    mutationFn: ({
      guildId,
      input,
    }: {
      gameId: string;
      guildId: string;
      input: { name?: string; apply_name?: string; is_active?: boolean };
    }) => updateGameGuild(guildId, input),
    onSuccess: (_, { gameId }) => invalidate(gameId),
  });
}

export function useRemoveGameGuild() {
  const invalidate = useInvalidateGuilds();
  return useMutation({
    mutationFn: ({ guildId }: { gameId: string; guildId: string }) => removeGameGuild(guildId),
    onSuccess: (_, { gameId }) => invalidate(gameId),
  });
}

export function useReorderGameGuilds() {
  const invalidate = useInvalidateGuilds();
  return useMutation({
    mutationFn: ({ gameId, orderedIds }: { gameId: string; orderedIds: string[] }) =>
      reorderGameGuilds(gameId, orderedIds),
    onSuccess: (_, { gameId }) => invalidate(gameId),
  });
}
