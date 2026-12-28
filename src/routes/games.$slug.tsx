import { createFileRoute } from "@tanstack/react-router";
import { GamePage } from "@/features/games/components/GamePage";

/** The catalog loads in the browser, so the tab title is derived from the URL. */
function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export const Route = createFileRoute("/games/$slug")({
  head: ({ params }) => {
    const title = titleFromSlug(params.slug);
    return {
      meta: [
        { title: `${title} — Black Rose` },
        {
          name: "description",
          content: `Black Rose teams, tournaments and guilds for ${title}.`,
        },
      ],
    };
  },
  component: GameRoute,
});

function GameRoute() {
  const { slug } = Route.useParams();
  return <GamePage slug={slug} />;
}
