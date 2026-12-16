import { notFound } from "next/navigation";
import { requireAdmin, site } from "@/lib/db";
import { findModule } from "@/lib/modules";
import { Manager } from "@/components/admin/manager";
import { Files } from "@/components/admin/media";
export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ modulo: string }>;
  searchParams: Promise<{ novo?: string }>;
}) {
  const db = await requireAdmin();
  const { modulo } = await params,
    m = findModule(modulo);
  if (modulo === "arquivos")
    return <Files items={(await site(["media"], db)).media} />;
  if (!m) notFound();
  const d = await site(
    [
      m.table,
      ...(m.fields.some((f) => f.kind === "image") ? (["media"] as const) : []),
      "categories",
      ...(modulo === "projetos"
        ? (["photos", "videos", "project_photos", "project_videos"] as const)
        : modulo === "albuns" || modulo === "fotografias"
          ? (["photos", "albums", "album_photos"] as const)
          : []),
    ],
    db,
  );
  return (
    <Manager
      key={modulo}
      name={modulo}
      d={d}
      create={!!(await searchParams).novo}
    />
  );
}
