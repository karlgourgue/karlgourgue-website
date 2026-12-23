const MARKDOWN_TYPE = "text/markdown; charset=utf-8";

const STATIC_PATHS = new Set([
  "/llms.txt",
  "/sitemap.xml",
  "/Karl_Gourgue_Resume.pdf",
  "/og-image.png",
  "/index.md",
  "/favicon.ico",
]);

const NOT_FOUND_MARKDOWN = `# Not found

That page is not on this site.

- Agent summary: https://karlgourgue.com/llms.txt
- Sitemap: https://karlgourgue.com/sitemap.xml
`;

function parseAccept(header) {
  if (!header) return [];
  return header.split(",").map((part) => {
    const [rawType, ...params] = part.trim().split(";");
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split("=");
      if (key === "q") {
        const parsed = Number(value);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    return { type: rawType.trim().toLowerCase(), q };
  });
}

function qualityFor(entries, type) {
  const exact = entries.find((entry) => entry.type === type);
  if (exact) return exact.q;
  const [group] = type.split("/");
  const groupWildcard = entries.find((entry) => entry.type === `${group}/*`);
  if (groupWildcard) return groupWildcard.q;
  const wildcard = entries.find((entry) => entry.type === "*/*");
  return wildcard ? wildcard.q : 0;
}

function prefersMarkdown(acceptHeader) {
  const entries = parseAccept(acceptHeader);
  const markdownQ = qualityFor(entries, "text/markdown");
  if (markdownQ <= 0) return false;
  const htmlQ = Math.max(
    qualityFor(entries, "text/html"),
    qualityFor(entries, "application/xhtml+xml")
  );
  const hasExplicitHtml = entries.some(
    (entry) => entry.type === "text/html" || entry.type === "application/xhtml+xml"
  );
  if (!hasExplicitHtml) return true;
  return markdownQ >= htmlQ;
}

function continueRequest(extraHeaders = {}) {
  return new Response(null, {
    headers: {
      "x-middleware-next": "1",
      ...extraHeaders,
    },
  });
}

function markdownResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": MARKDOWN_TYPE,
      Vary: "Accept",
    },
  });
}

export const config = {
  matcher: ["/", "/((?!_next/static|_next/image).*)"],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const wantsMarkdown = prefersMarkdown(request.headers.get("accept"));

  if (!wantsMarkdown) {
    if (path === "/" || path === "/index.html") {
      return continueRequest({ Vary: "Accept" });
    }
    return continueRequest();
  }

  if (path === "/" || path === "/index.html") {
    const markdownUrl = new URL("/index.md", url.origin);
    const markdown = await fetch(markdownUrl);
    const body = await markdown.text();
    return markdownResponse(body, markdown.ok ? 200 : 500);
  }

  if (STATIC_PATHS.has(path)) {
    return continueRequest({ Vary: "Accept" });
  }

  return markdownResponse(NOT_FOUND_MARKDOWN, 404);
}
