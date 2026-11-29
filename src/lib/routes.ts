import { projects } from "./projects";
import { SITE } from "./site";

export function sitemapXml(): string {
  const latest = projects.map((project) => project.updated).sort().at(-1) ?? "2026-11-29";
  const entries = [
    { loc: `${SITE.url}/`, lastmod: latest },
    { loc: `${SITE.url}/about`, lastmod: latest },
    { loc: `${SITE.url}/projects`, lastmod: latest },
    { loc: `${SITE.url}/ventures`, lastmod: latest },
    { loc: `${SITE.url}/how-we-work`, lastmod: latest },
    { loc: `${SITE.url}/contact`, lastmod: latest },
    { loc: `${SITE.url}/faq`, lastmod: latest },
    ...projects.map((project) => ({
      loc: `${SITE.url}/projects/${project.slug}`,
      lastmod: project.updated,
    })),
    { loc: `${SITE.url}/llms.txt`, lastmod: latest },
    { loc: `${SITE.url}/llms-full.txt`, lastmod: latest },
  ];
  const body = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.w3.org/2000/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return `User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: *
Allow: /

Sitemap: https://samgard.com/sitemap.xml
`;
}
