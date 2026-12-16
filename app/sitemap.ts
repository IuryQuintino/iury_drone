import { site } from "@/lib/db";
import { baseUrl, section } from "@/lib/model";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const d = await site([]);
  const projects = await site(["projects"]);
  return [
    ...[
      "",
      "portfolio",
      "galeria",
      "servicos",
      "sobre",
      "contato",
      "privacidade",
    ]
      .filter((k) => !k || k === "privacidade" || section(d, k))
      .map((k) => ({ url: baseUrl() + "/" + k })),
    ...projects.projects.map((p) => ({
      url: baseUrl() + "/portfolio/" + p.slug,
      lastModified: p.updated_at,
    })),
  ];
}
