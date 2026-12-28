import { Link } from "@tanstack/react-router";
import { Header } from "@/features/landing/components/Header";
import { Footer } from "@/features/landing/components/Footer";
import { useMemberSession } from "@/features/auth/hooks/useMemberSession";
import { hasFullMemberAccess } from "@/features/auth/utils/routes";
import { useActiveGames, useGamesWithGuilds } from "@/features/admin/features/games/hooks/useGames";
import type { Game } from "@/features/admin/features/games/services/games.service";
import { usePalworldServers } from "@/features/game-servers/hooks/usePalworldServers";
import { ArenaEmptyState } from "@/features/shared/components/ArenaEmptyState";
import { TournamentGrid } from "@/features/tournaments/components/TournamentGrid";
import { useCaptainTournamentRegistrations, useTournamentList } from "@/features/tournaments/hooks";
import { useGamePlayerCount, useGameTeams } from "../hooks/useGamePageData";
import { selectGameTournaments } from "../utils/game-tournaments";
import { GameSection, rowClass, sectionLinkClass } from "./GameSection";
import { GameTeamsSection } from "./GameTeamsSection";

const MAX_TOURNAMENTS = 6;
const joinClass =
  "clip-cta inline-flex h-12 items-center gap-2 bg-foreground px-6 font-tech text-ui-readable font-semibold uppercase text-background transition hover:bg-foreground/90";

/** Active-only: a direct URL cannot show a game that is hidden from the catalog. */
export function GamePage({ slug }: { slug: string }) {
  const catalog = useActiveGames();
  const game = catalog.isError
    ? undefined
    : catalog.data?.find((entry) => entry.is_active && entry.slug === slug);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      {game ? (
        // Keyed so paging and search state never carry over from another game.
        <GameContent key={game.id} game={game} />
      ) : (
        <main className="site-header-offset-hero mx-auto min-h-[60vh] max-w-3xl px-6 pb-20">
          {catalog.isPending ? (
            <p role="status" className="text-muted-foreground">
              Loading game…
            </p>
          ) : (
            <div role={catalog.isError ? "alert" : undefined}>
              <h1 className="font-display text-4xl tracking-display">
                {catalog.isError ? "Couldn't load this game" : "Game not available"}
              </h1>
              <p className="mt-4 text-muted-foreground">
                {catalog.isError
                  ? "Check your connection and try again."
                  : "Black Rose isn't currently running a community for this game."}
              </p>
              {catalog.isError && (
                <button
                  type="button"
                  className="mt-4 min-h-11 underline"
                  onClick={() => void catalog.refetch()}
                >
                  Try again
                </button>
              )}
            </div>
          )}
          <Link to="/" className={`${sectionLinkClass} mt-4`}>
            Back to home
          </Link>
        </main>
      )}
      <Footer />
    </div>
  );
}

function GameContent({ game }: { game: Game }) {
  const session = useMemberSession();
  const memberId = session && hasFullMemberAccess(session.role) ? session.id : undefined;
  const hasServers = game.slug === "palworld";

  const players = useGamePlayerCount(game.id);
  const teamsQuery = useGameTeams(game.id);
  const guildsQuery = useGamesWithGuilds();
  const tournamentList = useTournamentList();
  const registrations = useCaptainTournamentRegistrations(memberId);
  const { servers } = usePalworldServers(hasServers);

  const teams = teamsQuery.data ?? [];
  const guilds = guildsQuery.data?.find((entry) => entry.id === game.id)?.guilds ?? [];
  const tournaments = selectGameTournaments(tournamentList.tournaments, game);

  const hasPlayers = (players.data ?? 0) > 0;
  const isLoading =
    players.isPending || teamsQuery.isPending || guildsQuery.isPending || tournamentList.isLoading;
  const hasFailure = teamsQuery.isError || guildsQuery.isError || Boolean(tournamentList.error);
  const isEmpty = !hasServers && !teams.length && !guilds.length && !tournaments.length;

  // Only facts worth stating: a zero or a failed count is left out rather than shown.
  const stats = [
    { label: "Player", value: players.data ?? 0 },
    { label: "Team", value: teams.length },
    { label: "Tournament", value: tournaments.length },
    { label: "Guild", value: guilds.length },
  ].filter((stat) => stat.value > 0);

  const joinAction = session ? (
    <Link to="/dashboard" search={{ view: "games", focusGame: game.id }} className={joinClass}>
      Join in My Games
    </Link>
  ) : (
    <Link to="/login" search={{ redirect_to: `/games/${game.slug}` }} className={joinClass}>
      Sign in to join
    </Link>
  );

  function retryFailed() {
    if (teamsQuery.isError) void teamsQuery.refetch();
    if (guildsQuery.isError) void guildsQuery.refetch();
    if (tournamentList.error) void tournamentList.refetch();
  }

  return (
    <main>
      <section className="relative overflow-hidden border-b border-white/6 site-header-offset-hero pb-12">
        {game.tournament_header_image && (
          <img
            src={game.tournament_header_image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-35 saturate-[0.7]"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/70 to-background/30" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex items-center gap-4 sm:gap-6">
            {game.icon && (
              <img
                src={game.icon}
                alt=""
                width={80}
                height={80}
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-white/20 sm:h-20 sm:w-20"
              />
            )}
            <h1 className="min-w-0 break-words font-display text-4xl leading-tight tracking-display sm:text-6xl">
              {game.display_name}
            </h1>
          </div>
          <p className="mt-5 max-w-xl text-base leading-7 text-foreground/75">
            Play {game.display_name} with the Black Rose community
            {game.guild_platform ? ` on ${game.guild_platform}` : ""}.
          </p>

          {stats.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">
                    {stat.value === 1 ? stat.label : `${stat.label}s`}
                  </dt>
                  <dd className="font-display text-4xl tracking-display">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8">{joinAction}</div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-6 py-14">
        {hasFailure && (
          <div role="alert" className="border border-white/12 px-4 py-3 text-sm">
            Some details for this game couldn't be loaded.{" "}
            <button type="button" className="min-h-11 underline" onClick={retryFailed}>
              Try again
            </button>
          </div>
        )}

        {hasServers && (
          <GameSection
            id="game-servers"
            title="Servers"
            action={
              <Link to="/servers" className={sectionLinkClass}>
                All server details
              </Link>
            }
          >
            {servers.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {servers.map((server) => (
                  <li key={server.id} className="min-w-0">
                    <Link to="/servers/$id" params={{ id: server.id }} className={rowClass}>
                      <span
                        aria-hidden
                        className={`h-2 w-2 shrink-0 rounded-full ${server.online ? "bg-emerald-400" : "bg-white/25"}`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{server.name}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {server.online
                            ? `${server.currentPlayers}/${server.maxPlayers} online`
                            : "Offline"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Black Rose runs dedicated servers for verified members.
              </p>
            )}
          </GameSection>
        )}

        {guilds.length > 0 && (
          <GameSection
            id="game-guilds"
            title="Guilds"
            action={
              <Link to="/guilds" search={{ game: game.slug }} className={sectionLinkClass}>
                View guilds and apply
              </Link>
            }
          >
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {guilds.map((guild) => (
                <li key={guild.id} className="min-w-0">
                  <Link to="/guilds" search={{ game: game.slug }} className={rowClass}>
                    <span className="min-w-0 truncate text-sm font-medium">{guild.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </GameSection>
        )}

        {tournaments.length > 0 && (
          <GameSection
            id="game-tournaments"
            title="Tournaments"
            action={
              <Link to="/tournaments" className={sectionLinkClass}>
                All tournaments
              </Link>
            }
          >
            <TournamentGrid
              tournaments={tournaments.slice(0, MAX_TOURNAMENTS)}
              captainRegistrationByTournament={registrations.registrationByTournament}
              captainRegistrationLoading={Boolean(memberId) && registrations.isLoading}
            />
          </GameSection>
        )}

        {teams.length > 0 && <GameTeamsSection teams={teams} />}

        {isLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Loading game details…
          </p>
        ) : (
          isEmpty &&
          !hasFailure && (
            <ArenaEmptyState
              embedded
              eyebrow={hasPlayers ? "Community" : "Just getting started"}
              title={
                hasPlayers
                  ? `Nothing scheduled for ${game.display_name} yet`
                  : `Be one of the first in ${game.display_name}`
              }
              description={
                hasPlayers
                  ? "The players are here, but there are no teams, guilds or tournaments yet. They'll appear on this page once they're set up."
                  : "There are no teams, guilds or tournaments here yet. Join the game so organizers can see there's interest."
              }
            />
          )
        )}
      </div>
    </main>
  );
}
