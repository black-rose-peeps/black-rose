import { useQuery } from "@tanstack/react-query";
import { fetchTeamSummariesForGame } from "@/features/admin/features/teams/services/teams.service";
import { MEMBER_READ_QUERY_OPTIONS } from "@/features/member/queries/member-query-options";
import { fetchGamePlayerCount } from "../functions/game-player-count.functions";

export function useGamePlayerCount(gameId: string) {
  return useQuery({
    ...MEMBER_READ_QUERY_OPTIONS,
    queryKey: ["game-player-count", gameId],
    queryFn: () => fetchGamePlayerCount({ data: { gameId } }),
  });
}

export function useGameTeams(gameId: string) {
  return useQuery({
    ...MEMBER_READ_QUERY_OPTIONS,
    queryKey: ["game-teams", gameId],
    queryFn: () => fetchTeamSummariesForGame(gameId),
  });
}
