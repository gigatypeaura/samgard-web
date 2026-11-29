import { createServer } from "node:http";
import { access, readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "dist");
const port = Number(process.env.PORT || 4321);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  console.error("PORT must be an integer from 1 to 65535");
  process.exit(1);
}

try {
  await access(join(root, "index.html"));
} catch {
  console.error("dist/index.html is missing. Run npm run build first.");
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
};

function contentType(file) {
  return types[extname(file).toLowerCase()] || "application/octet-stream";
}

function safePath(rel) {
  const file = normalize(join(root, rel));
  if (file !== root && !file.startsWith(root + sep)) return null;
  return file;
}

async function existsFile(file) {
  try {
    const info = await stat(file);
    return info.isFile() ? file : null;
  } catch {
    return null;
  }
}

async function resolvePath(pathname) {
  const candidates =
    pathname === "/" ? ["/index.html"] : [pathname, `${pathname}.html`, `${pathname}/index.html`];
  for (const candidate of candidates) {
    const file = safePath(candidate);
    if (!file) continue;
    const found = await existsFile(file);
    if (found) return found;
  }
  return null;
}

function send(res, status, headers, body, headOnly) {
  res.writeHead(status, headers);
  if (headOnly) res.end();
  else res.end(body);
}

const server = createServer(async (req, res) => {
  const headOnly = req.method === "HEAD";
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(res, 405, { Allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" }, "Method not allowed", headOnly);
      return;
    }

    const url = new URL(req.url || "/", "http://127.0.0.1");
    if (url.pathname === "/healthz") {
      send(
        res,
        200,
        { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        "ok",
        headOnly,
      );
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      send(res, 400, { "content-type": "text/plain; charset=utf-8" }, "Bad request", headOnly);
      return;
    }

    if (pathname === "/404") {
      pathname = "/__missing__";
    }

    const blocked =
      /(?:^|\/)(?:DOMAIN-STATUS\.md|BUILD-NOTES\.md|projects\.internal\.json)$/i.test(pathname) ||
      pathname.includes("DOMAIN-STATUS") ||
      pathname.includes("BUILD-NOTES");
    if (blocked) {
      pathname = "/__missing__";
    }

    if (pathname.length > 1 && pathname.endsWith("/")) {
      send(res, 301, { Location: pathname.replace(/\/+$/, "") + url.search }, "", headOnly);
      return;
    }
    if (pathname.endsWith(".html")) {
      const bare = pathname.slice(0, -".html".length) || "/";
      send(res, 301, { Location: bare + url.search }, "", headOnly);
      return;
    }

    const file = await resolvePath(pathname);
    if (!file) {
      const notFound = await existsFile(join(root, "404.html"));
      const body = notFound ? await readFile(notFound) : "Not found";
      send(res, 404, { "content-type": "text/html; charset=utf-8" }, body, headOnly);
      return;
    }

    const body = headOnly ? "" : await readFile(file);
    send(
      res,
      200,
      {
        "content-type": contentType(file),
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
      },
      body,
      headOnly,
    );
  } catch (error) {
    console.error(error);
    send(res, 500, { "content-type": "text/plain; charset=utf-8" }, "error", headOnly);
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Samgard listening on ${port}`);
});
