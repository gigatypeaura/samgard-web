export const STATUS_LABEL = {
  live: "Live",
  preview: "Preview",
  building: "Building",
  parked: "Parked",
} as const;

export const STATUS_ORDER = ["live", "preview", "building", "parked"] as const;

export type Status = (typeof STATUS_ORDER)[number];

const CATEGORY_LABEL: Record<string, string> = {
  community: "Community",
  dating: "Match game",
  media: "Media",
  stories: "Stories",
  robotics: "Robotics",
  health: "Health",
  store: "Store",
  games: "Games",
  local: "Local",
  books: "Books",
  tools: "Tools",
};

export const CATEGORY_ORDER = Object.keys(CATEGORY_LABEL);

export function categoryLabel(category: string): string {
  return (
    CATEGORY_LABEL[category] ??
    category.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export function statusLabel(status: Status): string {
  return STATUS_LABEL[status];
}

export const VENTURE_GROUPS = [
  {
    id: "community-media",
    title: "Community and media",
    note: "Live community and media sites, a Doge and Dollar testnet design preview, plus drafts that are not public yet.",
  },
  {
    id: "stories",
    title: "Stories",
    note: "Being and Beings leads this group: family memory books, Living Editions, and a public library of approved life stories.",
  },
  {
    id: "robotics-health",
    title: "Robotics, health, and early bets",
    note: "Early work. PlugnOut is a preview, not an open store. The other names in this group are not public services yet.",
  },
  {
    id: "store-products",
    title: "Store and products",
    note: "Inner Alignment is live. The other names in this group are drafts and are not listed for sale on this hub.",
  },
  {
    id: "local",
    title: "Local, inbound only",
    note: "In the St. Augustine area. These pages are drafts. Write in if you want to ask about one of them.",
  },
] as const;

export type VentureGroup = (typeof VENTURE_GROUPS)[number]["id"];
