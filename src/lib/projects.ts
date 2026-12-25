import rawProjects from "../../data/projects.json";
import { CATEGORY_ORDER, STATUS_ORDER, VENTURE_GROUPS, type Status, type VentureGroup } from "./labels";
import { scrubPublic } from "./scrub";

export interface Faq {
  q: string;
  a: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface PublicProject {
  slug: string;
  name: string;
  tagline: string;
  url: string | null;
  status: Status;
  category: string;
  venture_group: VentureGroup;
  venture_sort: number;
  featured: boolean;
  featured_sort?: number;
  updated: string;
  description: string;
  facts: string[];
  faq: Faq[];
  roadmap: string;
  links?: ProjectLink[];
}

interface RawProject extends Omit<PublicProject, "status" | "venture_group"> {
  status: string;
  venture_group: string;
  owner_head?: string;
}

const NO_LINK_HOSTS = ["yournathealth.com", "healingontheway.com", "healingontheway.org", "30daypathtolight.com"];

const GROUP_IDS = new Set(VENTURE_GROUPS.map((group) => group.id));

function isStatus(value: string): value is Status {
  return (STATUS_ORDER as readonly string[]).includes(value);
}

function isGroup(value: string): value is VentureGroup {
  return GROUP_IDS.has(value as VentureGroup);
}

function validate(list: RawProject[]): PublicProject[] {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const featuredSorts = new Set<number>();
  const ventureSorts = new Map<string, Set<number>>();

  const cleaned = list.map((project) => {
    const where = project.slug || "(missing slug)";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug ?? "")) {
      errors.push(`${where}: slug must be lowercase words separated by hyphens`);
    } else if (slugs.has(project.slug)) {
      errors.push(`${where}: duplicate slug`);
    }
    slugs.add(project.slug);

    if (!project.name?.trim()) errors.push(`${where}: name is required`);
    if (!project.tagline?.trim()) errors.push(`${where}: tagline is required`);
    if ("owner_head" in project) {
      errors.push(`${where}: owner_head belongs in data/projects.internal.json, not the public list`);
    }
    if (!isStatus(project.status)) {
      errors.push(`${where}: status must be live, preview, building, or parked`);
    }
    if (!isGroup(project.venture_group)) {
      errors.push(
        `${where}: venture_group must be one of ${[...GROUP_IDS].join(", ")}`,
      );
    }
    if (!Number.isInteger(project.venture_sort)) {
      errors.push(`${where}: venture_sort must be a whole number`);
    } else {
      const used = ventureSorts.get(project.venture_group) ?? new Set<number>();
      if (used.has(project.venture_sort)) {
        errors.push(`${where}: venture_sort ${project.venture_sort} is already used in ${project.venture_group}`);
      }
      used.add(project.venture_sort);
      ventureSorts.set(project.venture_group, used);
    }
    if (typeof project.featured !== "boolean") errors.push(`${where}: featured must be true or false`);
    if (project.featured) {
      if (!Number.isInteger(project.featured_sort)) {
        errors.push(`${where}: featured projects need featured_sort`);
      } else if (featuredSorts.has(project.featured_sort)) {
        errors.push(`${where}: featured_sort ${project.featured_sort} is already used`);
      } else {
        featuredSorts.add(project.featured_sort);
      }
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(project.updated ?? "")) {
      errors.push(`${where}: updated must be YYYY-MM-DD`);
    }
    if (project.url !== null && !/^https:\/\/\S+$/.test(project.url ?? "")) {
      errors.push(`${where}: url must be an https URL or null`);
    }
    const blockedHost = NO_LINK_HOSTS.find((host) => (project.url ?? "").includes(host));
    if (blockedHost) {
      errors.push(`${where}: do not link ${blockedHost}; name it in prose only, or leave it out`);
    }
    if (!project.description?.trim()) errors.push(`${where}: description is required`);
    if (!Array.isArray(project.facts) || project.facts.length === 0) {
      errors.push(`${where}: facts must be a non-empty list`);
    }
    if (!Array.isArray(project.faq) || project.faq.length === 0) {
      errors.push(`${where}: faq must be a non-empty list`);
    } else {
      project.faq.forEach((item, index) => {
        if (!item?.q?.trim() || !item?.a?.trim()) {
          errors.push(`${where}: faq item ${index + 1} needs q and a`);
        }
      });
    }
    if (!project.roadmap?.trim()) errors.push(`${where}: roadmap is required`);
    if (project.links !== undefined) {
      if (!Array.isArray(project.links)) {
        errors.push(`${where}: links must be a list`);
      } else {
        project.links.forEach((link, index) => {
          if (!link?.label?.trim() || !/^https:\/\/\S+$/.test(link?.url ?? "")) {
            errors.push(`${where}: links item ${index + 1} needs a label and an https URL`);
          }
        });
      }
    }

    const slug = project.slug;
    const facts = (project.facts ?? []).map((fact) => scrubPublic(slug, fact)).filter(Boolean);
    const faq = (project.faq ?? [])
      .map((item) => ({ q: scrubPublic(slug, item.q), a: scrubPublic(slug, item.a) }))
      .filter((item) => item.q && item.a);

    const published: PublicProject = {
      slug,
      name: project.name,
      tagline: scrubPublic(slug, project.tagline),
      url: project.url,
      status: isStatus(project.status) ? project.status : "building",
      category: project.category,
      venture_group: isGroup(project.venture_group) ? project.venture_group : "community-media",
      venture_sort: project.venture_sort,
      featured: project.featured,
      updated: project.updated,
      description: scrubPublic(slug, project.description),
      facts,
      faq,
      roadmap: scrubPublic(slug, project.roadmap),
    };
    if (project.links?.length) {
      published.links = project.links.map((link) => ({
        label: link.label.trim(),
        url: link.url,
      }));
    }
    if (project.featured && Number.isInteger(project.featured_sort)) {
      published.featured_sort = project.featured_sort;
    }
    return published;
  });

  if (errors.length) {
    throw new Error(`data/projects.json\n${errors.map((error) => `- ${error}`).join("\n")}`);
  }
  return cleaned;
}

export const projects: PublicProject[] = validate(rawProjects as RawProject[]);

export function getProject(slug: string): PublicProject | undefined {
  return projects.find((project) => project.slug === slug);
}

export function featuredProjects(): PublicProject[] {
  return projects
    .filter((project) => project.featured)
    .sort((a, b) => (a.featured_sort ?? 0) - (b.featured_sort ?? 0));
}

export function liveProjects(): PublicProject[] {
  return projects.filter((project) => project.status === "live");
}

export function previewProjects(): PublicProject[] {
  return projects.filter((project) => project.status === "preview");
}

export function groupedByStatus(): { status: Status; categories: { category: string; projects: PublicProject[] }[] }[] {
  const unknown = [...new Set(projects.map((project) => project.category))].filter(
    (category) => !CATEGORY_ORDER.includes(category),
  );
  const categoryOrder = [...CATEGORY_ORDER, ...unknown];
  return STATUS_ORDER.map((status) => {
    const inStatus = projects.filter((project) => project.status === status);
    const categories = categoryOrder
      .map((category) => ({
        category,
        projects: inStatus.filter((project) => project.category === category),
      }))
      .filter((group) => group.projects.length > 0);
    return { status, categories };
  }).filter((group) => group.categories.length > 0);
}

export function groupedByVenture(): { id: VentureGroup; title: string; note: string; projects: PublicProject[] }[] {
  return VENTURE_GROUPS.map((group) => ({
    id: group.id,
    title: group.title,
    note: group.note,
    projects: projects
      .filter((project) => project.venture_group === group.id)
      .sort((a, b) => a.venture_sort - b.venture_sort),
  })).filter((group) => group.projects.length > 0);
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}
