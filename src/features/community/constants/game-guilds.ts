// export interface GameGuildEntry {
//   name: string;
//   /** Used in the modal title and the "Applying for:" line */
//   applyName: string;
// }

// export interface GameGuildConfig {
//   /** Value used in the URL: /guilds?game=<slug> */
//   slug: string;
//   /** Must match games.slug in Supabase (check your admin Games page) */
//   dbSlug: string;
//   title: string;
//   tag: string;
//   platform: string;
//   guilds: GameGuildEntry[];
//   /** `{guild}` is replaced with the guild's applyName */
//   template: string[];
// }

// const STREAM_LINE = "Streaming Page: (Twitch, TikTok, Facebook, YouTube – optional)";

// export const GAME_GUILDS: GameGuildConfig[] = [
//   {
//     slug: "wwm",
//     dbSlug: "where-winds-meet",
//     title: "Where Winds Meet",
//     tag: "WWM",
//     platform: "PC · PS5 · Mobile",
//     guilds: ["Noir", "Noctis", "Enigma", "Umbra"].map((n) => ({
//       name: n,
//       applyName: `BLKRose-${n}`,
//     })),
//     template: [
//       "IGN:",
//       "UID:",
//       "Class:",
//       "Platform: PC / PS5 / Mobile",
//       "Nationality:",
//       "Already in the clan? (Yes/No):",
//       "Applying for: {guild}",
//       STREAM_LINE,
//     ],
//   },
//   {
//     slug: "wow",
//     dbSlug: "wow-forever",
//     title: "World of Warcraft Forever",
//     tag: "WoW",
//     platform: "PC",
//     guilds: [{ name: "BlackRose", applyName: "BlackRose" }],
//     template: [
//       "Character Name:",
//       "Realm:",
//       "Faction:",
//       "Class / Spec:",
//       "Nationality:",
//       "Already in the guild? (Yes/No):",
//       "Applying for: {guild}",
//       STREAM_LINE,
//     ],
//   },
//   {
//     slug: "gw2",
//     dbSlug: "guild-wars-2",
//     title: "Guild Wars 2",
//     tag: "GW2",
//     platform: "PC",
//     guilds: [{ name: "BlackRose", applyName: "BlackRose" }],
//     template: [
//       "Account Name (Name.1234):",
//       "Character Name:",
//       "Profession:",
//       "Nationality:",
//       "Already in the guild? (Yes/No):",
//       "Applying for: {guild}",
//       STREAM_LINE,
//     ],
//   },
//   {
//     slug: "aion2",
//     dbSlug: "aion-2",
//     title: "Aion 2",
//     tag: "AION 2",
//     platform: "PC", // adjust if your members also play on mobile
//     guilds: ["Noctis", "Umbra", "BlackRose", "Remnants", "Monarchs"].map((n) => ({
//       name: n,
//       applyName: n,
//     })),
//     template: [
//       "IGN:",
//       "Server:",
//       "Class:",
//       "Nationality:",
//       "Already in the guild? (Yes/No):",
//       "Applying for: {guild}",
//       STREAM_LINE,
//     ],
//   },
// ];

// export const getGameGuilds = (slug: string) => GAME_GUILDS.find((g) => g.slug === slug);

// export const buildApplicationTemplate = (config: GameGuildConfig, guild: GameGuildEntry) =>
//   config.template.join("\n").replace("{guild}", guild.applyName);
