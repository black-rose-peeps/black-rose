import { useState, type RefObject } from "react";
import { Search } from "lucide-react";
import {
  AdaptiveModal,
  AdaptiveModalBody,
  AdaptiveModalContent,
  AdaptiveModalDescription,
  AdaptiveModalHeader,
  AdaptiveModalTitle,
} from "@/components/ui/adaptive-modal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useWoWForeverCountdown } from "../hooks/useWoWForeverCountdown";
import { CommunityGameLink, type CommunityGame } from "./CommunityGameLink";

interface GameBrowserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button that opened the panel; keyboard focus returns there on close. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  games: CommunityGame[];
  onlineCount: number;
  totalServers: number;
  isLoadingServers: boolean;
}

/** Every active community game in one searchable panel; only the panel scrolls, never the hero. */
export function GameBrowserDialog({
  open,
  onOpenChange,
  returnFocusRef,
  ...panel
}: GameBrowserDialogProps) {
  const isMobile = useIsMobile();

  return (
    <AdaptiveModal open={open} onOpenChange={onOpenChange}>
      <AdaptiveModalContent
        mobileSize="tall"
        className="gap-0 border-white/12 bg-[oklch(0.08_0_0)] p-0 md:h-[min(80vh,34rem)]"
        onOpenAutoFocus={(event) => {
          // Focusing the search field on phones would cover the games with the keyboard.
          if (!isMobile) return;
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
      >
        <GameBrowserPanel {...panel} onNavigate={() => onOpenChange(false)} />
      </AdaptiveModalContent>
    </AdaptiveModal>
  );
}

interface GameBrowserPanelProps extends Omit<
  GameBrowserDialogProps,
  "open" | "onOpenChange" | "returnFocusRef"
> {
  onNavigate: () => void;
}

/** Mounted only while open, so each visit starts with an empty search. */
export function GameBrowserPanel({
  games,
  onlineCount,
  totalServers,
  isLoadingServers,
  onNavigate,
}: GameBrowserPanelProps) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = query ? games.filter((game) => game.searchText.includes(query)) : games;

  return (
    <>
      <AdaptiveModalHeader>
        <AdaptiveModalTitle>Community Games</AdaptiveModalTitle>
        <AdaptiveModalDescription>
          {games.length} games Black Rose plays together.
        </AdaptiveModalDescription>
      </AdaptiveModalHeader>

      <label className="flex shrink-0 items-center gap-3 border-b border-white/8 px-4 focus-within:bg-white/4 sm:px-6">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search games…"
          aria-label="Search games"
          className="h-12 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
        />
      </label>

      <AdaptiveModalBody>
        <p className="sr-only" role="status">
          {query ? `${matches.length} of ${games.length} games shown` : ""}
        </p>
        {matches.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {matches.map((game) => (
              <li key={game.id}>
                <GameBrowserItem
                  game={game}
                  serverStatus={
                    game.hasServers && !isLoadingServers && totalServers > 0
                      ? `${onlineCount}/${totalServers} servers`
                      : undefined
                  }
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No games match “{search.trim()}”.
          </p>
        )}
      </AdaptiveModalBody>
    </>
  );
}

function GameBrowserItem({
  game,
  serverStatus,
  onNavigate,
}: {
  game: CommunityGame;
  serverStatus?: string;
  onNavigate: () => void;
}) {
  const launchCountdown = useWoWForeverCountdown(game.isWoWForever);

  return (
    <CommunityGameLink
      game={game}
      launchCountdown={launchCountdown}
      onNavigate={onNavigate}
      className="flex min-h-16 items-center gap-3 border border-white/8 bg-white/2 px-3 py-2 transition-colors hover:border-white/25 hover:bg-white/6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60"
    >
      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/20">
        <img
          src={game.icon}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm font-medium leading-tight text-foreground">
          {game.label}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {launchCountdown ? "Launch details" : (serverStatus ?? game.subtitle ?? "Servers")}
        </span>
      </span>
    </CommunityGameLink>
  );
}
