import type { Game } from "@/features/admin/features/games/services/games.service";
import type { PublicTournament } from "@/features/tournaments/hooks";

const STATUS_ORDER = ["Live", "Registration Open", "Registration Closed", "Completed"];

function rank(status: string): number {
  const index = STATUS_ORDER.indexOf(status);
  return index === -1 ? STATUS_ORDER.length : index;
}

/** One game's tournaments, joinable ones first. Rows without a game ID fall back to the name. */
export function selectGameTournaments(
  tournaments: PublicTournament[],
  game: Pick<Game, "id" | "name">,
): PublicTournament[] {
  return tournaments
    .filter((entry) => (entry.gameId ? entry.gameId === game.id : entry.game === game.name))
    .sort((a, b) => rank(a.status) - rank(b.status));
}
