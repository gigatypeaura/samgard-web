import { SITE_URL } from "../site.config.mjs";
import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dist = join(root, "dist");
const port = Number(process.env.CHECK_PORT || 4173);
const base = `http://127.0.0.1:${port}`;
const failures = [];

function fail(message) {
  failures.push(message);
}

const ALLOWED_X_HANDLES = new Set(["memecorpus", "dogecoindailydd", "samgardhq", "samgard"]);

function xHandle(url) {
  try {
    return new URL(url).pathname.split("/").filter(Boolean)[0]?.toLowerCase() ?? "";
  } catch {
    return "";
  }
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else files.push(path);
  }
  return files;
}

const projects = JSON.parse(await readFile(join(root, "data/projects.json"), "utf8"));
let internal = {};
try {
  internal = JSON.parse(await readFile(join(root, "data/projects.internal.json"), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const ownerHeads = Object.values(internal).filter((value) => typeof value === "string");

const allowedHosts = new Set([
  "samgard.com",
  "www.samgard.com",
  "schema.org",
  "www.sitemaps.org",
  "www.w3.org",
  "x.com",
  "memecorp.us",
  "www.memecorp.us",
  "singularitymatch.com",
  "www.singularitymatch.com",
  "youtube.com",
  "www.youtube.com",
]);
for (const project of projects) {
  if (!project.url) continue;
  allowedHosts.add(new URL(project.url).host);
}

const leaked = [
  "public copy here stays away from money wording",
  "this hub page does not discuss prices or payouts",
  "no money wording belongs on this page",
  "this page does not invite people to a private site",
  "do not mention prizes",
  "so this page does not treat it as a live shop",
  "prices or prize talk",
  "this file is a draft",
  "facts are from internal house files",
  "idea ledger",
  "house files",
  "ideas map",
  "roborent",
  "dd poster",
  "owner_head",
  "owner (internal)",
  "railway account",
  "internal list",
  "internal notes",
  "working files",
  "domain renewal",
  "30daypathtolight",
  "cutover",
  "railway",
  "typed yes",
  "ledger",
  "internal name",
  "internal",
  ["lova", "ble"].join(""),
];

const bots = [
  "GPTBot",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "OAI-SearchBot",
  "Applebot-Extended",
  "CCBot",
];

const ALLOWED_PHRASES = {
  family: [/personal or family pages/gi, /famil(?:y|ies)/gi],
  child: [/children(?:'|’|&#39;|&apos;)s/gi, /child named Wren/gi],
  health: [/your-nat-health/gi, /natural health/gi, /nat health/gi, /robotics, health/gi, />Health</gi, /category: health/gi],
  phone: [/shop phone/gi, /phone calls/gi, /phone numbers?/gi, /no phone/gi],
  address: [/email address/gi, /street address/gi, /public address/gi],
};

function lineAllowed(kind, line) {
  let rest = line;
  for (const pattern of ALLOWED_PHRASES[kind] ?? []) {
    pattern.lastIndex = 0;
    rest = rest.replace(pattern, "");
  }
  return !new RegExp(`\\b${kind}`, "i").test(rest);
}

function scanText(rel, text) {
  const lower = text.toLowerCase();
  for (const phrase of leaked) {
    if (lower.includes(phrase)) fail(`${rel}: leaked guidance: ${phrase}`);
  }
  if (/\bpayouts?\b/i.test(text)) fail(`${rel}: payout wording`);
  if (/\btreasur(?:y|ies)\b/i.test(text)) fail(`${rel}: treasury wording`);
  if (/\bprizes?\b/i.test(text)) fail(`${rel}: prize wording`);
  if (/\bcourt\b/i.test(text)) fail(`${rel}: court`);
  if (/\bemployer\b/i.test(text)) fail(`${rel}: employer`);
  if (/\bmoney\b/i.test(text)) fail(`${rel}: money`);
  if (/\$\s?\d/.test(text)) fail(`${rel}: dollar amount`);
  if (/\b\d{3}[-.)]\d{3}[-.]\d{4}\b/.test(text) || /\(\d{3}\)\s*\d{3}/.test(text)) {
    fail(`${rel}: phone number`);
  }
  if (lower.includes("owner_head")) fail(`${rel}: owner_head field leaked`);
  for (const head of ownerHeads) {
    if (text.includes(head)) fail(`${rel}: internal seat leaked: ${head}`);
  }
  const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [];
  for (const email of emails) {
    if (email.toLowerCase() !== "admin@dogeanddollar.com") fail(`${rel}: unexpected email ${email}`);
  }
  const urls = text.match(/https?:\/\/[^\s"'<>)]+/g) ?? [];
  for (const url of urls) {
    const cleaned = url.replace(/[.,;:]+$/g, "");
    let host = "";
    try {
      host = new URL(cleaned).host;
    } catch {
      fail(`${rel}: bad url ${url}`);
      continue;
    }
    if (!allowedHosts.has(host)) fail(`${rel}: unexpected host ${host} in ${cleaned}`);
    if (host === "x.com" && !ALLOWED_X_HANDLES.has(xHandle(cleaned))) {
      fail(`${rel}: unexpected X account ${cleaned}`);
    }
  }
  if (/<(?:form|iframe)\b/i.test(text)) fail(`${rel}: form or iframe`);
  if (/https?:\/\/(?:www\.)?(?:yournathealth\.com|healingontheway\.com|healingontheway\.org)/i.test(text)) {
    fail(`${rel}: linked a domain with no site`);
  }
  if (/href="[^"]*(?:yournathealth|healingontheway|30daypathtolight)/i.test(text)) {
    fail(`${rel}: href to an unlinked domain`);
  }
  if (/DOMAIN-STATUS|BUILD-NOTES|projects\.internal/i.test(text)) {
    fail(`${rel}: internal filename leaked`);
  }
  if (text.includes("https://samgard.com")) {
    fail(`${rel}: apex URL; use ${SITE_URL}`);
  }
  const lines = text.split(/\n/);
  for (const kind of ["family", "child", "health", "phone", "address"]) {
    const pattern = new RegExp(`\\b${kind}`, "i");
    for (const line of lines) {
      if (pattern.test(line) && !lineAllowed(kind, line)) {
        fail(`${rel}: unreviewed ${kind}: ${line.trim().slice(0, 180)}`);
      }
    }
  }
  if (/memecorp|dogecoin-daily/.test(rel) && /\bprices?\b/i.test(text)) {
    fail(`${rel}: price wording on MemeCorp or Dogecoin Daily`);
  }
  if (/\bprices?\b/i.test(text)) {
    const bad = lines.filter((line) => /\bprices?\b/i.test(line) && !/not final|still drafts|not published here/i.test(line));
    for (const line of bad) fail(`${rel}: price line needs review: ${line.trim().slice(0, 180)}`);
  }
}

const server = spawn(process.execPath, ["server.js"], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
server.stdout.on("data", (chunk) => {
  serverLog += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  serverLog += chunk.toString();
});

async function stop() {
  server.kill();
}

try {
  let up = false;
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch(`${base}/healthz`);
      if ((await res.text()) === "ok") {
        up = true;
        break;
      }
    } catch {
      /* server still starting */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  if (!up) {
    fail(`server did not start\n${serverLog}`);
    throw new Error("server");
  }

  const plugnout = projects.find((project) => project.slug === "plugnout");
  if (plugnout?.status !== "preview") fail("PlugnOut status must be preview");
  const doge = projects.find((project) => project.slug === "doge-and-dollar");
  if (doge?.status !== "preview") fail("Doge and Dollar status must be preview");
  const flagship = projects.find((project) => project.slug === "being-and-beings");
  if (!flagship?.featured || flagship.featured_sort !== 1) fail("Being and Beings must be the first featured project");
  for (const slug of ["your-nat-health", "healing-on-the-way"]) {
    const project = projects.find((item) => item.slug === slug);
    if (project?.url) fail(`${slug} must not have a url`);
  }
  if (projects.some((project) => project.owner_head)) fail("owner_head is still in data/projects.json");
  for (const path of ["/DOMAIN-STATUS.md", "/BUILD-NOTES.md", "/data/projects.internal.json"]) {
    const res = await fetch(`${base}${path}`, { redirect: "manual" });
    if (res.status !== 404) fail(`${path} should be 404, got ${res.status}`);
  }

  const files = await walk(dist);
  for (const file of files) {
    const rel = file.slice(dist.length + 1);
    if ([".html", ".txt", ".xml", ".svg"].includes(extname(file))) {
      scanText(rel, await readFile(file, "utf8"));
    }
  }

  const robots = await (await fetch(`${base}/robots.txt`)).text();
  for (const bot of bots) {
    if (!robots.includes(`User-agent: ${bot}`) || !robots.includes("Allow: /")) {
      fail(`robots.txt missing Allow for ${bot}`);
    }
  }
  if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) fail("robots.txt missing sitemap");
  if (!/User-agent:\s*\*\s+Allow:\s*\//.test(robots)) fail("robots.txt does not allow all");

  const sitemapRes = await fetch(`${base}/sitemap.xml`);
  const sitemap = await sitemapRes.text();
  if (!sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) fail("sitemap xmlns");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = new Set([
    `${SITE_URL}/`,
    `${SITE_URL}/about`,
    `${SITE_URL}/projects`,
    `${SITE_URL}/ventures`,
    `${SITE_URL}/how-we-work`,
    `${SITE_URL}/contact`,
    `${SITE_URL}/faq`,
    `${SITE_URL}/llms.txt`,
    `${SITE_URL}/llms-full.txt`,
    ...projects.map((project) => `${SITE_URL}/projects/${project.slug}`),
  ]);
  for (const loc of expected) {
    if (!locs.includes(loc)) fail(`sitemap missing ${loc}`);
  }
  for (const loc of locs) {
    if (!expected.has(loc)) fail(`sitemap has extra ${loc}`);
  }

  const seenLinks = new Set();
  async function checkUrl(url, { html = false } = {}) {
    if (seenLinks.has(url)) return null;
    seenLinks.add(url);
    const res = await fetch(url, { redirect: "manual" });
    if (res.status !== 200) {
      fail(`${url} returned ${res.status}`);
      return null;
    }
    const body = await res.text();
    if (html && !/<h1[\s>]/.test(body)) fail(`${url} has no h1 in the HTML`);
    if (html && /<script(?![^>]*type="application\/ld\+json")/i.test(body)) {
      fail(`${url} has a non-JSON-LD script`);
    }
    return body;
  }

  for (const loc of locs) {
    const path = new URL(loc).pathname;
    const body = await checkUrl(`${base}${path === "/" ? "/" : path}`);
    if (!body) continue;
    if (path.endsWith(".txt")) {
      if (!body.includes("Samgard") || !body.includes("admin@dogeanddollar.com")) {
        fail(`${path} is missing the public summary`);
      }
      continue;
    }
    if (path.endsWith(".xml")) continue;
    if (!/<h1[\s>]/.test(body)) fail(`${path} has no h1 in the HTML`);
    const blocks = [...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    if (blocks.length === 0) fail(`${path} has no JSON-LD`);
    for (const block of blocks) {
      let data;
      try {
        data = JSON.parse(block[1]);
      } catch (error) {
        fail(`${path} JSON-LD did not parse: ${error.message}`);
        continue;
      }
      const graph = data["@graph"] ?? [data];
      const types = graph.map((node) => node["@type"]);
      if (!graph.some((node) => node["@type"] === "Organization" && node.name === "Samgard")) {
        fail(`${path} JSON-LD missing Samgard Organization`);
      }
      for (const node of graph) {
        for (const key of ["telephone", "address", "founder", "employee", "givenName", "familyName"]) {
          if (key in node) fail(`${path} JSON-LD has ${key}`);
        }
        if (node["@type"] === "Organization" && node["@id"]?.endsWith("#organization")) {
          const sameAs = node.sameAs ?? [];
          const handles = new Set();
          for (const link of sameAs) {
            const host = new URL(link).host;
            if (host === "x.com") {
              const handle = xHandle(link);
              handles.add(handle);
              if (!ALLOWED_X_HANDLES.has(handle)) fail(`${path} sameAs social ${link}`);
            } else if (host === "youtube.com" || host === "www.youtube.com") {
              if (!link.includes("@beingandbeings")) fail(`${path} unexpected YouTube ${link}`);
            } else if (!allowedHosts.has(host)) {
              fail(`${path} sameAs host ${link}`);
            }
          }
          if (
            !handles.has("memecorpus") ||
            !handles.has("dogecoindailydd") ||
            !(handles.has("samgardhq") || handles.has("samgard"))
          ) {
            fail(`${path} sameAs missing an allowed X account`);
          }
          if (!Array.isArray(node.subOrganization) || node.subOrganization.length === 0) {
            fail(`${path} missing subOrganization`);
          }
          if (!Array.isArray(node.brand) || node.brand.length === 0) fail(`${path} missing brand`);
          if (node.logo !== `${SITE_URL}/logo.png`) fail(`${path} organization logo ${node.logo}`);
        }
      }
      if (path.startsWith("/projects/") && !types.includes("FAQPage")) fail(`${path} missing FAQPage`);
    }
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/);
    if (!canonical) fail(`${path} missing canonical`);
    else if (canonical[1] !== loc) fail(`${path} canonical ${canonical[1]} != ${loc}`);
    if (!body.includes('property="og:title"') || !body.includes('property="og:description"')) {
      fail(`${path} missing Open Graph tags`);
    }
    const ogUrl = body.match(/property="og:url" content="([^"]+)"/);
    if (!ogUrl) fail(`${path} missing og:url`);
    else if (ogUrl[1] !== loc) fail(`${path} og:url ${ogUrl[1]} != ${loc}`);
    if (!body.includes(`property="og:image" content="${SITE_URL}/og.png"`)) fail(`${path} missing og:image`);
    if (!body.includes('property="og:image:width" content="1200"')) fail(`${path} missing og:image:width`);
    if (!body.includes('property="og:image:height" content="630"')) fail(`${path} missing og:image:height`);
    if (!body.includes('name="twitter:card" content="summary_large_image"')) fail(`${path} twitter card`);
    if (!body.includes(`name="twitter:image" content="${SITE_URL}/og.png"`)) fail(`${path} missing twitter:image`);
    if (!body.includes('href="/favicon.ico"')) fail(`${path} missing favicon link`);

    const hrefs = [...body.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    for (const href of hrefs) {
      if (href.startsWith("#") || href.startsWith("mailto:")) {
        if (href.startsWith("mailto:") && href !== "mailto:admin@dogeanddollar.com") {
          fail(`${path} bad mailto ${href}`);
        }
        continue;
      }
      let next;
      if (href.startsWith("/")) next = `${base}${href}`;
      else if (href.startsWith(SITE_URL)) next = `${base}${new URL(href).pathname}`;
      else continue;
      await checkUrl(next);
    }
  }

  for (const project of projects) {
    const body = await (await fetch(`${base}/projects/${project.slug}`)).text();
    if (!body.includes(`<h1>${project.name}</h1>`) && !body.includes(`<h1>${project.name}</h1>`.replace(/&/g, "&amp;"))) {
      if (!body.includes(project.name)) fail(`/projects/${project.slug} missing the project name`);
    }
    if (!body.includes(project.faq[0].q)) fail(`/projects/${project.slug} missing FAQ question in HTML`);
    if (!body.includes("<h2>Facts</h2>")) fail(`/projects/${project.slug} missing facts`);
  }

  const missing = await fetch(`${base}/not-a-page`, { redirect: "manual" });
  if (missing.status !== 404) fail(`/not-a-page returned ${missing.status}`);
  const missingBody = await missing.text();
  if (!missingBody.includes("Page not found")) fail("404 page missing copy");

  const slash = await fetch(`${base}/about/`, { redirect: "manual" });
  if (slash.status !== 301 || slash.headers.get("location") !== "/about") {
    fail(`trailing slash redirect failed: ${slash.status} ${slash.headers.get("location")}`);
  }

  const home = await (await fetch(`${base}/`)).text();
  for (const phrase of [
    "Samgard is the company behind a set of sites and projects",
    "umbrella company",
    "Old Norse",
    "admin@dogeanddollar.com",
    "MemeCorp",
    "See the projects",
    "Being and Beings",
    "digital book file",
  ]) {
    if (!home.includes(phrase)) fail(`home missing: ${phrase}`);
  }
  if (/hardcover|printed book/i.test(home)) fail("home uses hardcover or printed book");
  const being = await (await fetch(`${base}/projects/being-and-beings`)).text();
  for (const phrase of [
    "digital book file",
    "Living Editions",
    "youtube.com/@beingandbeings",
    "John Allison Myers",
  ]) {
    if (!being.includes(phrase)) fail(`being-and-beings missing: ${phrase}`);
  }
  const dogePage = await (await fetch(`${base}/projects/doge-and-dollar`)).text();
  for (const phrase of ["testnet design preview", "nothing is for sale yet", "not an investment"]) {
    if (!dogePage.toLowerCase().includes(phrase)) fail(`doge-and-dollar missing: ${phrase}`);
  }
  const filesForBan = await walk(dist);
  for (const file of filesForBan) {
    if (![".html", ".txt", ".xml"].includes(extname(file))) continue;
    const text = await readFile(file, "utf8");
    if (/hardcover|printed book/i.test(text)) fail(`${file.slice(dist.length + 1)}: hardcover or printed book`);
  }
  if (home.includes("<form")) fail("home has a form");

  console.log(`checked ${locs.length} sitemap urls, ${seenLinks.size} internal links, ${files.length} built files`);
} finally {
  await stop();
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
console.log("ok");
