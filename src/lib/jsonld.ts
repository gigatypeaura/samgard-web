import { projects, type PublicProject } from "./projects";
import { ALLOWED_SOCIAL, PROJECT_SOCIAL, SITE, canonical } from "./site";

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

function hasPublicSite(project: PublicProject): boolean {
  return (project.status === "live" || project.status === "preview") && Boolean(project.url);
}

function workNode(project: PublicProject) {
  const hub = canonical(`/projects/${project.slug}`);
  return {
    "@type": hasPublicSite(project) ? "CreativeWork" : ["Project", "CreativeWork"],
    "@id": `${hub}#work`,
    name: project.name,
    description: project.tagline,
    url: project.url ?? hub,
    creator: { "@id": ORG_ID },
    isPartOf: { "@id": ORG_ID },
  };
}

function subOrganization(project: PublicProject) {
  const social = PROJECT_SOCIAL[project.slug] ?? [];
  const node: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${SITE.url}/#org-${project.slug}`,
    name: project.name,
    url: project.url,
    description: project.tagline,
    parentOrganization: { "@id": ORG_ID },
  };
  if (social.length && project.url) {
    node.sameAs = [...social, project.url];
  }
  return node;
}

export function organizationNode() {
  const seen = new Set<string>();
  const projectSites: string[] = [];
  for (const project of projects) {
    if (hasPublicSite(project) && project.url && !seen.has(project.url)) {
      seen.add(project.url);
      projectSites.push(project.url);
    }
  }
  const brands = projects.filter((project) => hasPublicSite(project));
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE.name,
    legalName: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    description: SITE.description,
    email: SITE.email,
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.email,
      contactType: "customer support",
      url: canonical("/contact"),
      availableLanguage: "English",
    },
    sameAs: [...projectSites, ...ALLOWED_SOCIAL],
    brand: brands.map((project) => ({ "@id": `${SITE.url}/#org-${project.slug}` })),
    subOrganization: brands.map(subOrganization),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Samgard projects",
      url: canonical("/projects"),
      itemListElement: projects.map(workNode),
    },
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: `${SITE.url}/`,
    name: SITE.name,
    description: SITE.description,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function webPageNode(title: string, description: string, path: string) {
  const url = canonical(path);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function faqCollection(
  items: { name: string; text: string }[],
  path: string,
) {
  const url = canonical(path);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.name,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.text,
      },
    })),
  };
}

export function faqPage(project: PublicProject) {
  const url = canonical(`/projects/${project.slug}`);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: project.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function breadcrumbList(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonical(item.path),
    })),
  };
}

export function jsonLd(graph: unknown[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");
}
