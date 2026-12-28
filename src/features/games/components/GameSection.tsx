import type { ReactNode } from "react";

interface GameSectionProps {
  id: string;
  title: string;
  /** Link to the full listing, shown beside the heading. */
  action?: ReactNode;
  children: ReactNode;
}

export function GameSection({ id, title, action, children }: GameSectionProps) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id={id} className="font-display text-3xl tracking-display">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const sectionLinkClass =
  "inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60";

export const rowClass =
  "flex min-h-16 items-center gap-4 border border-white/8 bg-white/2 px-4 py-3 transition-colors hover:border-white/25 hover:bg-white/6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60";
