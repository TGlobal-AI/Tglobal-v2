import { formatPostDate, getAllPosts, getPostBySlug } from "@/lib/blog";
import { OG_SIZE, renderBlogOg } from "../og";

/* Per-post share card, prerendered for every public post at build
   time (generateStaticParams + dynamicParams=false, same as the page). */

export const runtime = "nodejs";
export const dynamicParams = false;
export const alt = "TGlobal blog post";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return renderBlogOg({
    kicker: "Blog",
    title: post?.title ?? "TGlobal Blog",
    accent: post?.accent,
    footer: post ? `${formatPostDate(post.date)} · ${post.readingMinutes} min read` : "tglobal.in",
  });
}
