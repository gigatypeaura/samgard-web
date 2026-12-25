import { SITE_URL } from "../../site.config.mjs";

export const SITE = {
  name: "Samgard",
  url: SITE_URL,
  email: "admin@dogeanddollar.com",
  description:
    "Samgard is an umbrella company for a group of sites and projects, each with its own name. Being and Beings is the lead flagship. This hub explains the work, marks what is live, and keeps one public inbox.",
} as const;

/**
 * Official Samgard X account.
 * The handle is pending transfer to @samgard (X review, up to 7 days).
 * Swap this line to https://x.com/samgard when that transfer finishes.
 */
export const SAMGARD_X = "https://x.com/SamgardHQ" as const;

export const BEING_AND_BEINGS_YOUTUBE = "https://www.youtube.com/@beingandbeings" as const;

/** The only social profiles allowed on this site. */
export const ALLOWED_SOCIAL = [
  "https://x.com/memecorpus",
  "https://x.com/dogecoindailydd",
  SAMGARD_X,
  BEING_AND_BEINGS_YOUTUBE,
] as const;

export const PROJECT_SOCIAL: Record<string, readonly string[]> = {
  memecorp: ["https://x.com/memecorpus"],
  "dogecoin-daily": ["https://x.com/dogecoindailydd"],
  "being-and-beings": [BEING_AND_BEINGS_YOUTUBE],
};

export const NAV = [
  { href: "/projects", label: "Projects" },
  { href: "/ventures", label: "Ventures" },
  { href: "/about", label: "About" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

export function canonical(path: string): string {
  if (path === "/") return `${SITE.url}/`;
  return `${SITE.url}${path}`;
}

export function siteLabel(url: string): string {
  return url.replace(/^https:\/\//, "").replace(/\/$/, "");
}

export function mailto(): string {
  return `mailto:${SITE.email}`;
}
