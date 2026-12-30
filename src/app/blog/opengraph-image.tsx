import { OG_SIZE, renderBlogOg } from "./og";

export const runtime = "nodejs";
export const alt = "TGlobal Blog: notes from the build floor.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderBlogOg({
    kicker: "Blog",
    title: "Notes from the build floor.",
    accent: "build floor.",
    footer: "Weekly · AI-native engineering",
  });
}
