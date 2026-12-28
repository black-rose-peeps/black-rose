import { useQuery } from "@tanstack/react-query";
import { fetchPendingGameApplications } from "../services/game-membership.service";

/** Shared by the admin menu and the Members page, so both show the same number. */
export function usePendingGameApplications() {
  return useQuery({
    queryKey: ["admin", "pending-game-applications"],
    queryFn: fetchPendingGameApplications,
    refetchInterval: 5 * 60_000,
  });
}
