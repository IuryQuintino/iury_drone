import { notFound } from "next/navigation";
import { site } from "@/lib/db";
import { seo } from "@/lib/seo";
import { Project } from "@/components/sections";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    d = await site(["projects"]),
    p = d.projects.find((x) => x.slug === slug);
  return p
    ? seo(d.settings, "/portfolio/" + slug, p.title, p.description, p.image)
    : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const d = await site([
    "categories",
    "projects",
    "videos",
    "photos",
    "project_videos",
    "project_photos",
  ]);
  const p = d.projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return <Project p={p} d={d} />;
}
