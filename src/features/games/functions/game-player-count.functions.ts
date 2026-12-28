import { createServerFn } from "@tanstack/react-start";
import { parseGameIdInput } from "../utils/game-id";

/** Public aggregate: returns only a number. */
export const fetchGamePlayerCount = createServerFn({ method: "GET" })
  .validator(parseGameIdInput)
  .handler(async ({ data }): Promise<number> => {
    const { countAcceptedPlayers } = await import("../server/game-player-count.server");
    return countAcceptedPlayers(data.gameId);
  });
