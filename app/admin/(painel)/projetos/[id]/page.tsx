import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, site } from "@/lib/db";
import { Project } from "@/components/sections";
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const db = await requireAdmin(),
    { id } = await params;
  const d = await site(
    [
      "projects",
      "categories",
      "videos",
      "photos",
      "project_photos",
      "project_videos",
    ],
    db,
  );
  const p = d.projects.find((x) => x.id === id);
  if (!p) notFound();
  return (
    <>
      <Link className="text-link" href="/admin/projetos">
        ← Projetos
      </Link>
      <p>Prévia privada. Aqui também aparecem mídias em rascunho.</p>
      <Project p={p} d={d} preview />
    </>
  );
}
