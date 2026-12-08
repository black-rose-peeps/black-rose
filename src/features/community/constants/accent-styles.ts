interface AccentStyle {
  accentLine: string;
  accentTag: string;
}

const STYLES: Record<string, AccentStyle> = {
  cyan: {
    accentLine: "from-cyan-400/80 via-cyan-400/20 to-transparent",
    accentTag: "border-cyan-400/35 text-cyan-100 bg-cyan-500/8",
  },
  amber: {
    accentLine: "from-amber-400/80 via-amber-400/20 to-transparent",
    accentTag: "border-amber-400/35 text-amber-200 bg-amber-500/8",
  },
  red: {
    accentLine: "from-red-400/80 via-red-400/20 to-transparent",
    accentTag: "border-red-400/35 text-red-200 bg-red-500/8",
  },
  violet: {
    accentLine: "from-violet-400/80 via-violet-400/20 to-transparent",
    accentTag: "border-violet-400/35 text-violet-200 bg-violet-500/8",
  },
  indigo: {
    accentLine: "from-indigo-400/80 via-indigo-400/20 to-transparent",
    accentTag: "border-indigo-400/35 text-indigo-200 bg-indigo-500/8",
  },
  emerald: {
    accentLine: "from-emerald-400/80 via-emerald-400/20 to-transparent",
    accentTag: "border-emerald-400/35 text-emerald-200 bg-emerald-500/8",
  },
  pink: {
    accentLine: "from-pink-400/80 via-pink-400/20 to-transparent",
    accentTag: "border-pink-400/35 text-pink-200 bg-pink-500/8",
  },
  blue: {
    accentLine: "from-blue-400/80 via-blue-400/20 to-transparent",
    accentTag: "border-blue-400/35 text-blue-200 bg-blue-500/8",
  },
  orange: {
    accentLine: "from-orange-400/80 via-orange-400/20 to-transparent",
    accentTag: "border-orange-400/35 text-orange-200 bg-orange-500/8",
  },
  green: {
    accentLine: "from-green-400/80 via-green-400/20 to-transparent",
    accentTag: "border-green-400/35 text-green-200 bg-green-500/8",
  },
  purple: {
    accentLine: "from-purple-400/80 via-purple-400/20 to-transparent",
    accentTag: "border-purple-400/35 text-purple-200 bg-purple-500/8",
  },
};

const FALLBACK: AccentStyle = {
  accentLine: "from-white/60 via-white/20 to-transparent",
  accentTag: "border-white/25 text-white/80 bg-white/6",
};

export function getAccentStyle(accentClass: string | null | undefined): AccentStyle {
  const value = (accentClass ?? "").toLowerCase();
  const key = Object.keys(STYLES).find((color) => value.includes(color));
  return key ? STYLES[key] : FALLBACK;
}
