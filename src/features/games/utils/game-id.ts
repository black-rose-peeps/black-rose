const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Runtime check for direct callers of public server functions. */
export function parseGameIdInput(input: { gameId: string }): { gameId: string } {
  if (typeof input?.gameId !== "string" || !UUID.test(input.gameId))
    throw new Error("Invalid game.");
  return { gameId: input.gameId };
}
