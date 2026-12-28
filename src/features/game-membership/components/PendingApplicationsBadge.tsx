import { usePendingGameApplications } from "../hooks/usePendingGameApplications";

export function PendingApplicationsBadge() {
  const { data } = usePendingGameApplications();
  const total = (data ?? []).reduce((sum, game) => sum + game.count, 0);
  if (!total) return null;
  return (
    <span className="ml-auto min-w-5 border border-amber-300/40 bg-amber-300/10 px-1.5 text-center text-xs tabular-nums text-amber-300">
      <span aria-hidden="true">{total > 99 ? "99+" : total}</span>
      <span className="sr-only">
        {total} {total === 1 ? "game application" : "game applications"} waiting
      </span>
    </span>
  );
}
