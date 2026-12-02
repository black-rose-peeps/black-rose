import { GameCard } from "./GameCard";
import { CommunitySection } from "./CommunitySection";
import wwmBanner from "@/assets/wwm-tournament-header.jpg";
import warcraftHeader from "/warcraft-header.jpg";
import guildWars2Header from "/guildwars2-header.jpg";
import aion2Header from "/aion2-header.jpg";

export function GameGuildsTab() {
  return (
    <CommunitySection
      eyebrow="Community Gaming"
      heading="Game Guilds TEST"
      description="Black Rose maintains in-game guilds across titles where the community plays together. Find your guild and apply to join."
    >
      <GameCard
        title="Where Winds Meet"
        subtitle="Community · In-Game Guilds"
        description="Four active Black Rose guilds in Where Winds Meet — Noir, Noctis, Enigma, and Umbra. Apply through the verification channel to join your guild."
        tag="WWM"
        bannerSrc={wwmBanner}
        bannerAlt="Where Winds Meet"
        ctaLabel="View Guilds"
        ctaHref="/guilds"
        ctaGame="wwm"
        accentLine="from-cyan-400/80 via-cyan-400/20 to-transparent"
        accentTag="border-cyan-400/35 text-cyan-100 bg-cyan-500/8"
      />

      <GameCard
        title="World of Warcraft Forever"
        subtitle="Community · In-Game Guilds"
        description="Black Rose has a guild in World of Warcraft Forever: BlackRose. Apply through the verification channel to join."
        tag="WoW"
        bannerSrc={warcraftHeader}
        bannerAlt="World of Warcraft Forever"
        ctaLabel="View Guilds"
        ctaHref="/guilds"
        ctaGame="wow"
        accentLine="from-amber-400/80 via-amber-400/20 to-transparent"
        accentTag="border-amber-400/35 text-amber-200 bg-amber-500/8"
      />

      <GameCard
        title="Guild Wars 2"
        subtitle="Community · In-Game Guilds"
        description="Black Rose has a guild in Guild Wars 2: BlackRose. Apply through the verification channel to join."
        tag="GW2"
        bannerSrc={guildWars2Header}
        bannerAlt="Guild Wars 2"
        ctaLabel="View Guilds"
        ctaHref="/guilds"
        ctaGame="gw2"
        accentLine="from-red-400/80 via-red-400/20 to-transparent"
        accentTag="border-red-400/35 text-red-200 bg-red-500/8"
      />

      <GameCard
        title="Aion 2"
        subtitle="Community · In-Game Guilds"
        description="Five Black Rose guilds in Aion 2: Noctis, Umbra, BlackRose, Remnants, and Monarchs. Apply through the verification channel to join your guild."
        tag="AION 2"
        bannerSrc={aion2Header}
        bannerAlt="Aion 2"
        ctaLabel="View Guilds"
        ctaHref="/guilds"
        ctaGame="aion2"
        accentLine="from-violet-400/80 via-violet-400/20 to-transparent"
        accentTag="border-violet-400/35 text-violet-200 bg-violet-500/8"
      />
    </CommunitySection>
  );
}
