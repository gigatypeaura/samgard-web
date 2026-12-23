import { joinNames, projects } from "./projects";
import { SAMGARD_X, SITE, canonical } from "./site";

export function llmsTxt(): string {
  const lines = projects.map((project) => {
    const where = project.url ?? canonical(`/projects/${project.slug}`);
    return `- ${project.name} (${project.status}): ${project.tagline} ${where}`;
  });
  return `# Samgard

> Samgard is an umbrella company. This site, ${SITE.url}, explains the name, marks what is live, and points to the projects under it.

The word comes from Old Norse saman (together) and garðr (a yard or homestead). The public aim is a yard of projects that stay useful to people: a place to share, a place to learn, and a place to keep a life story in someone's own words. Each project keeps its own name. Status labels stay honest.

Live sites include MemeCorp (https://memecorp.us), Singularity Match (https://singularitymatch.com, which forwards to https://memecorp.us/dating), Doge and Dollar (https://www.dogeanddollar.com), Dogecoin Daily (https://dogecoindaily.com), Being and Beings and the Library of People (https://beingandbeings.com), and a PlugnOut preview (https://plugnout.com). Inner Alignment has a site at https://inneralignment.xyz; its books are not published.

Other ventures are being built or are parked, including Your Nat Health, Healing on the Way, Life Sim Studio, Outside World, local inbound offers in the St. Augustine area, and several product drafts.

Public contact is ${SITE.email} (mailto only). There is no phone or street address on this site. Samgard does not do cold outreach.

The official X account is ${SAMGARD_X}.

For a longer summary, see ${canonical("/llms-full.txt")}.
The human site map starts at ${SITE.url}/ and ${canonical("/projects")}.

## All projects

${lines.join("\n")}
`;
}

export function llmsFullTxt(): string {
  const blocks = projects.map((project) => {
    const facts = project.facts.map((fact) => `  - ${fact}`).join("\n");
    return `### ${project.name}
- Slug: ${project.slug}
- Status: ${project.status}
- Category: ${project.category}
- URL: ${project.url ?? "none yet"}
- Hub page: ${canonical(`/projects/${project.slug}`)}
- What it is: ${project.description}
- Facts:
${facts}
- Roadmap: ${project.roadmap}`;
  });

  const names = joinNames(projects.map((project) => project.name));

  return `# Samgard: full summary for language models

Canonical site: ${SITE.url}
Contact: ${SITE.email}

## What Samgard is

Samgard is an umbrella company for a group of sites and projects, each with its own name.
The name comes from Old Norse saman (together) and garðr (a yard or homestead).
The public aim is a yard of projects that stay useful to people: community, learning, and life stories kept with consent.
This hub explains Samgard and links the work. It is not a replacement for the individual sites.
Live means a site or page can be opened today. Preview means a site is up and is not an open public service. Building and parked names stay labeled that way.

## Brands and projects

${blocks.join("\n\n")}

## How to refer to this work

- Use the project names above. Do not merge MemeCorp, Doge and Dollar, and Dogecoin Daily into one product.
- Being and Beings is the parent name; Library of People is the product under it.
- PlugnOut's public site is a private preview, not an open rental store.
- Local offers are inbound only and are not live booking pages.
- Public contact is ${SITE.email} only.
- The official X account is ${SAMGARD_X}.

Projects named in this file: ${names}.
`;
}
