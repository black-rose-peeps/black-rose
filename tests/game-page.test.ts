import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const game = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Valorant",
  slug: "valorant",
  display_name: "Valorant",
  icon: null,
  tournament_header_image: null,
  guild_platform: "PC",
  is_active: true,
};
const ok = (data: unknown) => ({ data, isPending: false, isError: false, refetch() {} });
const failed = { data: undefined, isPending: false, isError: true, refetch() {} };
const f = {
  games: ok([game]) as unknown,
  guilds: ok([]) as unknown,
  players: ok(0) as unknown,
  teams: ok([]) as unknown,
  tournaments: [] as unknown[],
  session: null as unknown,
  serversEnabled: [] as boolean[],
  countQuery: [] as unknown[],
  countResult: { count: 7, error: null } as { count: number | null; error: unknown },
};
Object.assign(globalThis, { __gamePage: f });
const react = import.meta.resolve("react");
const mocks: [string, string][] = [
  [
    "@tanstack/react-router",
    `import {createElement as h} from '${react}';export const Link=({children,to,params,search,...p})=>h('a',{...p,href:to.replace(/\\$(\\w+)/g,(_,k)=>params[k])+(search?'?'+new URLSearchParams(search):'')},children);`,
  ],
  ["landing/components/Header", "export const Header=()=>null;"],
  ["landing/components/Footer", "export const Footer=()=>null;"],
  ["hooks/useMemberSession", "export const useMemberSession=()=>globalThis.__gamePage.session;"],
  [
    "hooks/useGames",
    "const f=globalThis.__gamePage;export const useActiveGames=()=>f.games;export const useGamesWithGuilds=()=>f.guilds;",
  ],
  [
    "hooks/useGamePageData",
    "const f=globalThis.__gamePage;export const useGamePlayerCount=()=>f.players;export const useGameTeams=()=>f.teams;",
  ],
  [
    "hooks/usePalworldServers",
    "export const usePalworldServers=e=>{globalThis.__gamePage.serversEnabled.push(e);return {servers:[]}};",
  ],
  [
    "tournaments/hooks",
    "export const useTournamentList=()=>({tournaments:globalThis.__gamePage.tournaments,isLoading:false,error:null});export const useCaptainTournamentRegistrations=()=>({registrationByTournament:new Map(),isLoading:false});",
  ],
  [
    "components/TournamentGrid",
    `import {createElement as h} from '${react}';export const TournamentGrid=({tournaments})=>tournaments.map(t=>h('i',{key:t.id},t.id));`,
  ],
  [
    "components/ArenaEmptyState",
    `import {createElement as h} from '${react}';export const ArenaEmptyState=p=>h('p',null,p.title);`,
  ],
  [
    "@/lib/supabase-admin",
    `const f=globalThis.__gamePage;export const getSupabaseAdmin=()=>{const q={from(t){f.countQuery.push(['from',t]);return q},select(c,o){f.countQuery.push(['select',c,o]);return q},eq(k,v){f.countQuery.push(['eq',k,v]);return q},then(r){r(f.countResult)}};return q};`,
  ],
];
const hooks = registerHooks({
  resolve(specifier, context, next) {
    const mock = mocks.find(([suffix]) => specifier.endsWith(suffix));
    return mock
      ? { url: "data:text/javascript," + encodeURIComponent(mock[1]), shortCircuit: true }
      : next(specifier, context);
  },
});
const { GamePage } = await import("../src/features/games/components/GamePage");
const { selectGameTournaments } = await import("../src/features/games/utils/game-tournaments");
const { countAcceptedPlayers } =
  await import("../src/features/games/server/game-player-count.server");
const { parseGameIdInput } = await import("../src/features/games/utils/game-id");
hooks.deregister();

const render = (slug = "valorant") => renderToStaticMarkup(createElement(GamePage, { slug }));
const team = (i: number) => ({
  id: `t${i}`,
  name: `Team ${i}`,
  tag: `T${i}`,
  activeTournamentName: null,
});

test.beforeEach(() => {
  Object.assign(f, {
    games: ok([game]),
    guilds: ok([]),
    players: ok(0),
    teams: ok([]),
    tournaments: [],
    session: null,
    serversEnabled: [],
    countQuery: [],
    countResult: { count: 7, error: null },
  });
});

test("inactive, unknown and failed catalogs never show a game page", () => {
  f.games = ok([{ ...game, is_active: false }]);
  assert.match(render(), /Game not available/);
  f.games = ok([game]);
  assert.match(render("nope"), /Game not available/);
  f.games = { ...failed, data: [game] };
  assert.match(render(), /load this game/);
  assert.doesNotMatch(render(), /Sign in to join/);
});

test("a populated game shows counts and only the first page of teams", () => {
  f.players = ok(42);
  f.teams = ok(Array.from({ length: 73 }, (_, i) => team(i)));
  f.guilds = ok([{ ...game, guilds: [{ id: "g", name: "Rose Guild" }] }]);
  const html = render();
  assert.match(html, /Players<\/dt><dd[^>]*>42</);
  assert.match(html, /Teams<\/dt><dd[^>]*>73</);
  assert.equal(html.match(/href="\/teams\//g)?.length, 12);
  assert.match(html, /Rose Guild/);
  assert.match(html, /href="\/guilds\?game=valorant"/);
  assert.doesNotMatch(html, /Tournaments|Be one of the first/);
  assert.deepEqual(f.serversEnabled, [false]);
});

test("a game with no activity invites the first players instead of listing zeroes", () => {
  const html = render();
  assert.match(html, /Be one of the first in Valorant/);
  assert.doesNotMatch(html, /<dl|<h2/);
});

test("a failed count is hidden and a failed section is reported, never shown as empty", () => {
  f.players = failed;
  assert.doesNotMatch(render(), /Players/);
  f.teams = failed;
  assert.match(render(), /be loaded/);
  assert.doesNotMatch(render(), /Be one of the first/);
});

test("the join link signs guests in and opens My Games for members", () => {
  assert.match(render(), /href="\/login\?redirect_to=%2Fgames%2Fvalorant"/);
  f.session = { id: "me", role: "verified" };
  assert.match(render(), new RegExp(`href="/dashboard\\?view=games&amp;focusGame=${game.id}"`));
});

test("tournaments match by game ID, fall back to the name, and put joinable events first", () => {
  const rows = [
    { id: "done", game: "Valorant", gameId: game.id, status: "Completed" },
    { id: "legacy", game: "Valorant", status: "Registration Open" },
    { id: "live", game: "Old name", gameId: game.id, status: "Live" },
    { id: "other", game: "Valorant", gameId: "another-game", status: "Live" },
  ];
  const ids = selectGameTournaments(rows as never, game).map((row) => row.id);
  assert.deepEqual(ids, ["live", "legacy", "done"]);
});

test("the public player count reads only a number of accepted members of an active game", async () => {
  assert.equal(await countAcceptedPlayers(game.id), 7);
  assert.deepEqual(f.countQuery, [
    ["from", "game_memberships"],
    ["select", "game_id, games!inner(is_active)", { count: "exact", head: true }],
    ["eq", "game_id", game.id],
    ["eq", "status", "accepted"],
    ["eq", "games.is_active", true],
  ]);
  f.countResult = { count: null, error: { message: "secret detail" } };
  await assert.rejects(countAcceptedPlayers(game.id), /Could not load the player count/);
  for (const gameId of ["", "valorant", `${game.id}x`, undefined])
    assert.throws(() => parseGameIdInput({ gameId } as never), /Invalid game/);
});
