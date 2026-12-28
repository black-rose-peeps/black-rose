import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { TeamSummary } from "@/features/admin/features/teams/services/teams.service";
import { GameSection, rowClass } from "./GameSection";

const PAGE_SIZE = 12;

/** Newest teams first, revealed a page at a time so large games keep a short page. */
export function GameTeamsSection({ teams }: { teams: TeamSummary[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const remaining = teams.length - visibleCount;

  return (
    <GameSection id="game-teams" title="Teams">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teams.slice(0, visibleCount).map((team) => (
          <li key={team.id} className="min-w-0">
            <Link to="/teams/$id" params={{ id: team.id }} className={rowClass}>
              <span className="grid h-11 min-w-11 shrink-0 place-items-center border border-white/15 bg-white/5 px-2 font-display text-base tracking-display">
                {team.tag}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{team.name}</span>
                {team.activeTournamentName && (
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    Playing in {team.activeTournamentName}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          className="mt-4 inline-flex min-h-11 items-center border border-white/15 bg-white/4 px-5 text-sm transition-colors hover:border-white/25 hover:bg-white/8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60"
        >
          Show {Math.min(PAGE_SIZE, remaining)} more of {remaining} remaining
        </button>
      )}
    </GameSection>
  );
}
