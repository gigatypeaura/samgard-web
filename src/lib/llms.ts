import { joinNames, projects } from "./projects";
import { BEING_AND_BEINGS_YOUTUBE, SAMGARD_X, SITE, canonical } from "./site";

export function llmsTxt(): string {
  const lines = projects.map((project) => {
    const where = project.url ?? canonical(`/projects/${project.slug}`);
    return `- ${project.name} (${project.status}): ${project.tagline} ${where}`;
  });
  return `# Samgard

> Samgard is an umbrella company. This site, ${SITE.url}, explains the name, marks what is live, and points to the projects under it.

The word comes from Old Norse saman (together) and garðr (a yard or homestead). The public aim is a yard of projects that stay useful to people: a place to share, a place to learn, and a place to keep a life story in someone's own words. Each project keeps its own name. Status labels stay honest.

Being and Beings (https://beingandbeings.com) is the lead flagship. It offers collaborative family memory books as a digital book file, Living Editions on a permanent page, and a three-tier family documentary video archive. The YouTube channel is ${BEING_AND_BEINGS_YOUTUBE}, including the U.S. Presidents and Voices of History real-voice series and the John Allison Myers pilot.

Other live sites include MemeCorp (https://www.memecorp.us), Singularity Match (https://www.memecorp.us/dating), Dogecoin Daily (https://dogecoindaily.com), the Library of People (https://beingandbeings.com/library), and Inner Alignment (https://inneralignment.xyz). Doge and Dollar (https://www.dogeanddollar.com) is a testnet design preview: no live reserve, nothing for sale yet, and not an investment. PlugnOut (https://plugnout.com) is a private preview.

Other ventures are being built or are parked, including Future President, Your Nat Health, Healing on the Way, Life Sim Studio, Outside World, local inbound offers in the St. Augustine area, and several product drafts.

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
    const extra = (project.links ?? []).map((link) => `  - ${link.label}: ${link.url}`).join("\n");
    return `### ${project.name}
- Slug: ${project.slug}
- Status: ${project.status}
- Category: ${project.category}
- URL: ${project.url ?? "none yet"}
- Hub page: ${canonical(`/projects/${project.slug}`)}
- What it is: ${project.description}
- Facts:
${facts}${extra ? `\n- More links:\n${extra}` : ""}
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
Live means a site or page can be opened today. Preview means a site is up and is not an open public service, or it is a design preview. Building and parked names stay labeled that way.

## Lead flagship

Being and Beings is Samgard's lead flagship project at https://beingandbeings.com.
It offers collaborative family memory books delivered as a digital book file, Living Editions, and a three-tier family documentary video archive.
The YouTube channel is ${BEING_AND_BEINGS_YOUTUBE}.
That channel includes the U.S. Presidents and Voices of History real-voice series and the John Allison Myers pilot.

## Brands and projects

${blocks.join("\n\n")}

## How to refer to this work

- Use the project names above. Do not merge MemeCorp, Doge and Dollar, and Dogecoin Daily into one product.
- Being and Beings is the parent name and the lead flagship. Library of People is the public shelf under it.
- Doge and Dollar is a testnet design preview. It has no live reserve, nothing for sale yet, and it is not an investment.
- MemeCorp is an agent and human meme community and studio.
- PlugnOut's public site is a private preview, not an open rental store.
- Local offers are inbound only and are not live booking pages.
- Public contact is ${SITE.email} only.
- The official X account is ${SAMGARD_X}.

Projects named in this file: ${names}.
`;
}
