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
  queries: [] as unknown[][],
  tables: {} as Record<string, { data: unknown; error?: unknown }>,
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
    `const f=globalThis.__gamePage;export const getSupabaseAdmin=()=>({from(table){const log=[table];f.queries.push(log);let range=null;const q={then(res){const t=f.tables[table]??{data:[]};res({error:null,...t,data:range&&Array.isArray(t.data)?t.data.slice(range[0],range[1]+1):t.data})}};for(const m of ['select','eq','in','order','range','maybeSingle'])q[m]=(...a)=>{log.push([m,...a]);if(m==='range')range=a;return q};return q}});`,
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
const { countGamePlayers } = await import("../src/features/games/server/game-player-count.server");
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
    queries: [],
    tables: {},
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
  f.players = ok(47);
  assert.match(render(), /Nothing scheduled for Valorant yet/);
  assert.doesNotMatch(render(), /Be one of the first/);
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

const GUILD = "1193921905795792906";
const VALORANT_ROLE = "1465129387182522450";
const uuid = (n: number) => `${String(n).padStart(8, "0")}-1111-4111-8111-111111111111`;
const catalog = (slug: string, is_active = true) => ({
  data: { slug, name: slug, display_name: slug, is_active },
});

/** Runs with a fake Discord and a clock far enough ahead that earlier cached counts expired. */
async function withDiscord<T>(
  reply: (url: string) => Response,
  hour: number,
  run: () => Promise<T>,
) {
  const real = { fetch: globalThis.fetch, now: Date.now, warn: console.warn };
  const env = { token: process.env.DISCORD_BOT_TOKEN, guild: process.env.DISCORD_GUILD_ID };
  const urls: string[] = [];
  const start = real.now();
  process.env.DISCORD_BOT_TOKEN = "test-token";
  process.env.DISCORD_GUILD_ID = GUILD;
  Date.now = () => start + hour * 3_600_000;
  console.warn = () => {};
  globalThis.fetch = (async (url: unknown) => {
    urls.push(String(url));
    return reply(String(url));
  }) as typeof fetch;
  try {
    return { result: await run(), urls };
  } finally {
    globalThis.fetch = real.fetch;
    Date.now = real.now;
    console.warn = real.warn;
    for (const [key, value] of [
      ["DISCORD_BOT_TOKEN", env.token],
      ["DISCORD_GUILD_ID", env.guild],
    ] as const)
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
  }
}

test("players are accepted members plus team players, counted once, or Discord's total if larger", async () => {
  f.tables = {
    games: catalog("valorant"),
    game_memberships: { data: [{ member_id: "a" }, { member_id: "b" }] },
    team_members: { data: [{ user_id: "b" }, { user_id: "c" }, { user_id: "c" }] },
  };
  const small = await withDiscord(
    () => Response.json({ [VALORANT_ROLE]: 2 }),
    1,
    () => countGamePlayers(uuid(1)),
  );
  assert.equal(small.result, 3);
  const large = await withDiscord(
    () => Response.json({ [VALORANT_ROLE]: 656 }),
    2,
    async () => [await countGamePlayers(uuid(2)), await countGamePlayers(uuid(3))],
  );
  assert.deepEqual(large.result, [656, 656]);
  // One totals-only request serves every game; members are never listed.
  assert.deepEqual(large.urls, [`https://discord.com/api/v10/guilds/${GUILD}/roles/member-counts`]);
  const queries = JSON.stringify(f.queries);
  assert.ok(queries.includes('["eq","status","accepted"]'));
  assert.ok(queries.includes('["in","status",["captain","active"]]'));
});

test("a Discord outage falls back to website players, and a game without a role has no count", async () => {
  f.tables = {
    games: catalog("valorant"),
    team_members: { data: Array.from({ length: 1001 }, (_, i) => ({ user_id: `u${i}` })) },
  };
  const down = await withDiscord(
    () => new Response("{}", { status: 503 }),
    3,
    async () => [await countGamePlayers(uuid(4)), await countGamePlayers(uuid(5))],
  );
  assert.deepEqual(down.result, [1001, 1001]);
  assert.equal(down.urls.length, 1);
  f.tables.games = catalog("teamfight-tactics");
  const noRole = await withDiscord(
    () => Response.json([]),
    4,
    () => countGamePlayers(uuid(6)),
  );
  assert.deepEqual([noRole.result, noRole.urls.length], [0, 1]);
});

test("a newly added game finds its Discord role by name, unless the match is unclear", async () => {
  const roles = [
    { id: "10", name: "🎮 Once-Human" },
    { id: "11", name: "Dota" },
    { id: "12", name: "dota" },
    { id: "13", name: "Rust", managed: true },
    { id: "14", name: "CS2" },
  ];
  const counts = { 10: 99, 11: 91, 12: 5, 13: 1, 14: 69 };
  const games: [string, Record<string, unknown>, number][] = [
    ["by name", { slug: "oh", name: "Once Human", display_name: "OH" }, 99],
    ["by slug", { slug: "cs2", name: "Counter-Strike 2", display_name: "Counter-Strike" }, 69],
    ["two roles share the name", { slug: "dota", name: "Dota", display_name: "Dota" }, 0],
    ["bot role", { slug: "rust", name: "Rust", display_name: "Rust" }, 0],
    ["partial name", { slug: "dota-2", name: "Dota 2", display_name: "Dota 2" }, 0],
  ];
  const { result, urls } = await withDiscord(
    (url) => Response.json(url.endsWith("/roles") ? roles : counts),
    5,
    async () => {
      const totals: number[] = [];
      for (const [index, [, row]] of games.entries()) {
        f.tables = { games: { data: { ...row, is_active: true } } };
        totals.push(await countGamePlayers(uuid(20 + index)));
      }
      return totals;
    },
  );
  games.forEach(([label, , expected], index) => assert.equal(result[index], expected, label));
  assert.equal(urls.length, 2);
});

test("inactive games report nobody, and database errors and bad IDs reveal no details", async () => {
  f.tables = { games: catalog("valorant", false) };
  assert.equal(await countGamePlayers(uuid(7)), 0);
  f.tables = { games: { data: null, error: { message: "secret detail" } } };
  await assert.rejects(countGamePlayers(uuid(8)), /^Error: Could not load the player count\.$/);
  for (const gameId of ["", "valorant", `${game.id}x`, undefined])
    assert.throws(() => parseGameIdInput({ gameId } as never), /Invalid game/);
});
