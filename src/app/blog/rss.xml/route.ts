import { BLOG_URL, getAllPosts } from "@/lib/blog";

/* RSS 2.0 feed at /blog/rss.xml, generated once at build time. */
export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(iso: string): string {
  return new Date(`${iso}T09:00:00Z`).toUTCString();
}

export function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((p) => {
      const url = `${BLOG_URL}/${p.slug}`;
      const categories = p.tags.map((t) => `<category>${escapeXml(t)}</category>`).join("");
      return `<item><title>${escapeXml(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${rfc822(p.date)}</pubDate><description>${escapeXml(p.description)}</description>${categories}</item>`;
    })
    .join("");

  const lastBuild = posts[0] ? rfc822(posts[0].updated) : new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>TGlobal Blog</title><link>${BLOG_URL}</link><description>Weekly notes from TGlobal on shipping AI-native software.</description><language>en</language><lastBuildDate>${lastBuild}</lastBuildDate><atom:link href="${BLOG_URL}/rss.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
