import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { Header } from "@/features/landing/components/Header";
import { Footer } from "@/features/landing/components/Footer";
import { Emblem } from "@/features/shared/components/Emblem";
import { useMemberSession } from "@/features/auth/hooks/useMemberSession";
import { useGamesWithGuilds } from "@/features/admin/features/games/hooks/useGames";
import type {
  GameGuild,
  GameWithGuilds,
} from "@/features/admin/features/games/services/games.service";
import { DiscordAppAnchor } from "@/features/shared/components/DiscordAppAnchor";
import { DISCORD_VERIFICATION_CHANNEL_URL } from "@/features/auth/constants";

export const Route = createFileRoute("/guilds")({
  head: () => ({
    meta: [
      { title: "In-Game Guilds — Black Rose" },
      {
        name: "description",
        content: "Meet the Black Rose guilds across our community games.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { game?: string } => ({
    game: typeof search.game === "string" ? search.game : undefined,
  }),
  component: GuildsPage,
});

// ---------------------------------------------------------------------------
// Application template
// ---------------------------------------------------------------------------

const DEFAULT_TEMPLATE = [
  "IGN:",
  "Class:",
  "Nationality:",
  "Already in the guild? (Yes/No):",
  "Applying for: {guild}",
  "Streaming Page: (Twitch, TikTok, Facebook, YouTube – optional)",
].join("\n");

function buildApplicationTemplate(game: GameWithGuilds, guild: GameGuild): string {
  const template = game.guild_template?.trim() ? game.guild_template : DEFAULT_TEMPLATE;
  return template.replace(/\{guild\}/g, () => guild.apply_name);
}

function gameImage(game: GameWithGuilds): string {
  return game.guild_card_image || game.tournament_header_image || "";
}

// ---------------------------------------------------------------------------
// Copy button
// ---------------------------------------------------------------------------

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    if (!navigator.clipboard?.writeText) return;
    void navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="clip-cta inline-flex h-9 items-center gap-2 bg-foreground px-4 font-tech text-[10px] uppercase tracking-wider text-background transition hover:bg-foreground/90"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          {label}
        </>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Application modal
// ---------------------------------------------------------------------------

function ApplyModal({
  game,
  guild,
  onClose,
}: {
  game: GameWithGuilds;
  guild: GameGuild;
  onClose: () => void;
}) {
  const template = buildApplicationTemplate(game, guild);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Apply to ${guild.apply_name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg border border-white/12 bg-[oklch(0.07_0_0)]">
        <span className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l border-t border-white/25" />
        <span className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-r border-t border-white/25" />
        <span className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/15" />
        <span className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b border-r border-white/15" />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />

        <div className="flex items-start justify-between border-b border-white/8 px-6 py-4">
          <div>
            <p className="font-tech text-[10px] uppercase tracking-wider text-white/40">
              Guild Application
            </p>
            <h2 className="mt-0.5 font-display text-2xl tracking-display text-white">
              {guild.apply_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center border border-white/15 bg-white/5 transition-colors hover:border-white/30 hover:bg-white/10"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5 text-white/60" />
          </button>
        </div>

        <div className="px-4 py-5 sm:px-6 sm:py-5">
          <p className="mb-4 text-sm leading-6 text-white/50">
            Copy the template below, fill in your details, then post it in the Black Rose Discord
            verification channel.
          </p>

          <pre className="mb-4 overflow-x-auto whitespace-pre-wrap border border-white/10 bg-black/40 px-4 py-3 font-mono text-sm leading-6 text-white/80">
            {template}
          </pre>

          <div className="flex flex-wrap items-center gap-3">
            <CopyButton value={template} label="Copy Template" />
            <DiscordAppAnchor
              discordUrl={DISCORD_VERIFICATION_CHANNEL_URL}
              className="clip-cta inline-flex h-9 items-center gap-2 border border-white/15 bg-white/4 px-4 font-tech text-[10px] uppercase tracking-wider text-white/60 transition hover:border-white/25 hover:bg-white/8 hover:text-white"
            >
              Open Verification Channel →
            </DiscordAppAnchor>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Guild card
// ---------------------------------------------------------------------------

function GuildCard({
  game,
  guild,
  index,
  onApply,
  isAuthenticated,
}: {
  game: GameWithGuilds;
  guild: GameGuild;
  index: number;
  onApply: (guild: GameGuild) => void;
  isAuthenticated: boolean;
}) {
  const ordinal = String(index + 1).padStart(2, "0");

  return (
    <article className="clip-angle-lg group relative flex flex-col overflow-hidden border border-white/[0.07] bg-[oklch(0.055_0_0)] shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset] transition duration-500 hover:shadow-[0_24px_64px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.06)_inset]">
      <span className="pointer-events-none absolute left-0 top-0 z-10 h-5 w-5 border-l border-t border-white/20" />
      <span className="pointer-events-none absolute right-0 top-0 z-10 h-5 w-5 border-r border-t border-white/20" />
      <span className="pointer-events-none absolute bottom-0 left-0 z-10 h-5 w-5 border-b border-l border-white/15" />
      <span className="pointer-events-none absolute bottom-0 right-0 z-10 h-5 w-5 border-b border-r border-white/15" />

      <div className="relative h-36 overflow-hidden">
        {gameImage(game) && (
          <img
            src={gameImage(game)}
            alt={game.name}
            className="h-full w-full object-cover object-center brightness-[0.55] saturate-[0.55] transition duration-700 group-hover:brightness-70 group-hover:saturate-80"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.055_0_0)] via-[oklch(0.055_0_0/0.35)] to-transparent" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.15) 2px, rgba(255,255,255,0.15) 3px)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-4 font-display text-5xl tracking-display text-white/10 transition duration-300 group-hover:text-white/20"
        >
          {ordinal}
        </p>
      </div>

      <div className="relative flex flex-1 flex-col px-5 pt-4 pb-0">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.15]" />

        <div className="relative">
          <p className="font-tech text-label-readable uppercase tracking-[0.08em] text-muted-foreground">
            Black Rose · {game.short_tag || game.display_name}
          </p>
          <h3 className="mt-1 font-display text-3xl tracking-display text-white leading-tight">
            {guild.name}
          </h3>
        </div>
      </div>

      <div className="relative px-5 pb-5 pt-4">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.15]" />
        <div className="relative border-t border-white/[0.07] pt-4">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => onApply(guild)}
              className="cursor-pointer clip-cta inline-flex h-10 w-full items-center justify-center gap-2 bg-foreground font-tech text-[10px] uppercase tracking-wider text-background transition hover:bg-foreground/90"
            >
              Apply Now
              <span aria-hidden>→</span>
            </button>
          ) : (
            <Link
              to="/login"
              search={{ redirect_to: `/guilds?game=${game.slug}` }}
              className="clip-cta inline-flex h-10 w-full items-center justify-center gap-2 border border-white/15 bg-white/4 font-tech text-[10px] uppercase tracking-wider text-white/60 transition hover:border-white/25 hover:bg-white/8 hover:text-white"
            >
              Sign In to Apply
              <span aria-hidden>→</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function GuildsPage() {
  const session = useMemberSession();
  const isAuthenticated = session !== null;
  const { game: gameParam } = Route.useSearch();
  const [activeGuild, setActiveGuild] = useState<GameGuild | null>(null);
  const { data: games, isLoading, isError, refetch } = useGamesWithGuilds();

  // No ?game= param: show the first game that has guilds.
  const game = gameParam ? games?.find((g) => g.slug === gameParam) : games?.[0];

  if (!game)
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <main className="site-header-offset-hero mx-auto min-h-[60vh] max-w-3xl px-6 pb-20">
          <h1 className="font-display text-4xl tracking-display">In-Game Guilds</h1>
          <p role={isError ? "alert" : "status"} className="mt-4 text-muted-foreground">
            {isLoading
              ? "Loading guilds…"
              : isError
                ? "Unable to load guilds. Please try again."
                : "Guild information is currently unavailable."}
          </p>
          {isError && (
            <button type="button" className="mt-4 underline" onClick={() => void refetch()}>
              Retry
            </button>
          )}
          <Link to="/community" className="mt-6 inline-block underline">
            Back to community
          </Link>
        </main>
        <Footer />
      </div>
    );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* ── Page hero ─────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/6 site-header-offset-hero pb-20">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(255,255,255,0.06),transparent)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
        <Emblem
          spin
          className="pointer-events-none absolute -right-20 top-0 h-128 w-lg opacity-[0.04]"
        />

        {gameImage(game) && (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-[0.12]"
            style={{
              backgroundImage: `url(${gameImage(game)})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              maskImage: "linear-gradient(to right, transparent, black)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black)",
            }}
          />
        )}

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="mb-4 inline-flex items-center gap-3 font-tech text-label-readable uppercase text-muted-foreground">
            <span className="h-px w-10 bg-border" />
            Community Gaming
          </div>

          <h1 className="font-display text-5xl tracking-display sm:text-6xl md:text-7xl">
            In-Game Guilds
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
            {game.guilds.length === 1
              ? `Black Rose has an active guild in ${game.name}. Apply and rise together in the world.`
              : `Black Rose runs ${game.guilds.length} active guilds in ${game.name}. Find your guild, apply, and rise together in the world.`}
          </p>

          <div className="mt-10 grid w-full max-w-xl grid-cols-2 divide-x divide-white/8 border border-white/8 bg-white/2.5 sm:inline-grid sm:w-auto">
            {[
              { label: "Active Guilds", value: game.guilds.length },
              { label: "Platform", value: game.guild_platform || "—" },
            ].map((s) => (
              <div key={s.label} className="px-4 py-4 sm:px-6 sm:py-5">
                <div className="font-display text-2xl tracking-display sm:text-3xl md:text-4xl">
                  {s.value}
                </div>
                <div className="mt-1 font-tech text-label-readable uppercase text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Guild grid ────────────────────────────────────── */}
      <main className="relative bg-[oklch(0.05_0_0)]">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />

        <div className="relative mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8">
            <p className="font-tech text-label-readable uppercase text-muted-foreground">
              {game.name}
            </p>
            <h2 className="mt-1 font-display text-3xl tracking-display text-white">
              Active Guilds
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {game.guilds.map((guild, i) => (
              <GuildCard
                key={guild.id}
                game={game}
                guild={guild}
                index={i}
                onApply={setActiveGuild}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        </div>
      </main>

      <Footer />

      {activeGuild && (
        <ApplyModal game={game} guild={activeGuild} onClose={() => setActiveGuild(null)} />
      )}
    </div>
  );
}
