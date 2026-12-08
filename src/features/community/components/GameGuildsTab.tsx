import { GameCard } from "./GameCard";
import { CommunitySection } from "./CommunitySection";
import { useGamesWithGuilds } from "@/features/admin/features/games/hooks/useGames";
import { getAccentStyle } from "../constants/accent-styles";

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function GameGuildsTab() {
  const { data: games, isLoading, isError } = useGamesWithGuilds();

  return (
    <CommunitySection
      eyebrow="Community Gaming"
      heading="Game Guilds"
      description="Black Rose maintains in-game guilds across titles where the community plays together. Find your guild and apply to join."
    >
      {isLoading && <p className="col-span-full text-sm text-muted-foreground">Loading guilds…</p>}
      {isError && (
        <p role="alert" className="col-span-full text-sm text-muted-foreground">
          Unable to load guilds. Please try again later.
        </p>
      )}
      {!isLoading && !isError && games?.length === 0 && (
        <p className="col-span-full text-sm text-muted-foreground">No guilds available yet.</p>
      )}

      {games?.map((game) => {
        const names = game.guilds.map((guild) => guild.name);
        const description =
          names.length === 1
            ? `Black Rose has a guild in ${game.name}: ${names[0]}. Apply through the verification channel to join.`
            : `${names.length} active Black Rose guilds in ${game.name} — ${joinNames(names)}. Apply through the verification channel to join your guild.`;
        const { accentLine, accentTag } = getAccentStyle(game.accent_class);

        return (
          <GameCard
            key={game.id}
            title={game.name}
            subtitle="Community · In-Game Guilds"
            description={description}
            tag={game.short_tag || game.display_name}
            bannerSrc={game.guild_card_image || game.tournament_header_image || ""}
            bannerAlt={game.name}
            ctaLabel="View Guilds"
            ctaHref="/guilds"
            ctaGame={game.slug}
            accentLine={accentLine}
            accentTag={accentTag}
          />
        );
      })}
    </CommunitySection>
  );
}
