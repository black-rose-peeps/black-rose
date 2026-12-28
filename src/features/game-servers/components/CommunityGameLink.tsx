import { Link } from "@tanstack/react-router";
import type { MouseEvent, ReactNode } from "react";
import type { LaunchCountdown } from "../utils/wow-forever-launch";
import { getWoWForeverCountdown, WOW_FOREVER_PAGE_PATH } from "../utils/wow-forever-launch";

export interface CommunityGame {
  id: string;
  slug: string;
  label: string;
  /** Lowercased label, name and slug, so either "wow" or the full title matches. */
  searchText: string;
  icon: string;
  hasServers: boolean;
  isWoWForever: boolean;
}

interface CommunityGameLinkProps {
  game: CommunityGame;
  launchCountdown: LaunchCountdown | null;
  className?: string;
  /** Extra classes while the link points at the temporary launch page. */
  launchClassName?: string;
  onNavigate?: () => void;
  children: ReactNode;
}

/** A sleeping tab or a delayed timer must never open the expired promotion. */
function guardPromotionExpiry(event: MouseEvent<HTMLAnchorElement>, slug: string) {
  if (!getWoWForeverCountdown(Date.now())) {
    event.currentTarget.setAttribute("href", `/games/${encodeURIComponent(slug)}`);
    event.currentTarget.removeAttribute("target");
    event.currentTarget.removeAttribute("rel");
  }
}

/** Single source of truth for where a community game leads, shared by the rail and the browser. */
export function CommunityGameLink({
  game,
  launchCountdown,
  className = "",
  launchClassName = "",
  onNavigate,
  children,
}: CommunityGameLinkProps) {
  return launchCountdown ? (
    <a
      href={WOW_FOREVER_PAGE_PATH}
      aria-label={game.label}
      className={`${className} ${launchClassName}`}
      onClick={(event) => {
        guardPromotionExpiry(event, game.slug);
        onNavigate?.();
      }}
      onAuxClick={(event) => guardPromotionExpiry(event, game.slug)}
      onContextMenu={(event) => guardPromotionExpiry(event, game.slug)}
    >
      {children}
    </a>
  ) : (
    <Link
      to="/games/$slug"
      params={{ slug: game.slug }}
      aria-label={game.label}
      className={className}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}
