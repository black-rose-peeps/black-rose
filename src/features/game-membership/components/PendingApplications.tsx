import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import type { PendingGameApplications } from "../types";

export interface PendingApplicationsState {
  games: PendingGameApplications[] | undefined;
  failed: boolean;
  onRetry: () => void;
}

export function PendingApplications({
  games,
  failed,
  onRetry,
  onReview,
}: PendingApplicationsState & { onReview: (gameId: string) => void }) {
  if (!games && !failed) return null;
  return (
    <div className="space-y-2" role="group" aria-label="Applications waiting for review">
      <h3 className="text-sm font-medium">Waiting for review</h3>
      {!games ? (
        <p role="alert" className="text-sm text-muted-foreground">
          Could not check for waiting applications.{" "}
          <Button type="button" variant="link" className="h-auto p-0" onClick={onRetry}>
            Try again
          </Button>
        </p>
      ) : games.length === 0 ? (
        <p className="text-sm text-muted-foreground">No applications are waiting.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {games.map((game) => (
            <li key={game.gameId} className="max-w-full">
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-11 max-w-full flex-col items-start gap-0.5 whitespace-normal py-2 text-left"
                onClick={() => onReview(game.gameId)}
              >
                <span className="break-words">
                  {game.gameName}: {game.count} waiting
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {game.count === 1 ? "Applied" : "Oldest applied"}{" "}
                  {formatDistanceToNow(new Date(game.oldestAt), { addSuffix: true })}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
