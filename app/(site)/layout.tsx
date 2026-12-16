import { site } from "@/lib/db";
import { Navigation, Footer } from "@/components/nav";
import { theme, palette } from "@/lib/theme";
import "./visual.css";
export const dynamic = "force-dynamic";
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const d = await site(["equipment"]);
  const visible = d.site_sections.filter(
    (r) => r.code !== "equipamentos" || d.equipment.length,
  );
  const t = theme(d.settings);
  return (
    <div
      className="site"
      data-motion={t.motion}
      data-position={t.position}
      data-look={t.look}
      style={palette(t)}
    >
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Navigation s={d.settings} visible={visible} />
      <main id="conteudo">{children}</main>
      <Footer s={d.settings} visible={visible} />
    </div>
  );
}
