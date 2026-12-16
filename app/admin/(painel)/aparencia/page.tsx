import { requireAdmin, site } from "@/lib/db";
import { Appearance } from "@/components/admin/appearance";
export default async function Page() {
  const db = await requireAdmin();
  const d = await site(["media"], db);
  return (
    <Appearance
      settings={d.settings}
      items={d.media}
      eyebrow={
        d.site_sections.find((x) => x.code === "inicio")?.title ||
        d.settings.brand
      }
    />
  );
}
