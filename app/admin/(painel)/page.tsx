import Link from "next/link";
import { requireAdmin } from "@/lib/db";
import {
  Plus,
  FolderOpen,
  Film,
  Camera,
  BriefcaseBusiness,
  CircleCheck,
  FilePenLine,
  Quote,
  Images,
  ArrowUpRight,
} from "lucide-react";
export default async function Dashboard() {
  const db = await requireAdmin();
  const cards = [
    ["Projetos", "projects", "projetos"],
    ["Vídeos", "videos", "videos"],
    ["Fotografias", "photos", "fotografias"],
    ["Serviços ativos", "services", "servicos", "sim"],
    ["Projetos publicados", "projects", "projetos", "sim"],
    ["Projetos em rascunho", "projects", "projetos", "nao"],
    ["Depoimentos", "testimonials", "depoimentos"],
    ["Imagens na biblioteca", "media", "arquivos"],
  ];
  const icons = [
    FolderOpen,
    Film,
    Camera,
    BriefcaseBusiness,
    CircleCheck,
    FilePenLine,
    Quote,
    Images,
  ];
  const totals = await Promise.all(
    cards.map(async ([, table, , status]) => {
      let q = db.from(table).select("id", { count: "exact", head: true });
      if (status) q = q.eq("published", status === "sim");
      if (status === "nao") q = q.eq("archived", false);
      const { count, error } = await q;
      if (error) throw Error("Falha ao consultar totais.");
      return count;
    }),
  );
  return (
    <>
      <div className="iq-hero">
        <span className="admin-eyebrow">Iury Quintino</span>
        <h1>Visão geral</h1>
        <div className="flex flex-wrap gap-3 mt-5">
          <Link href="/admin/arquivos" className="btn primary">
            <Images size={17} />
            Biblioteca de imagens
          </Link>
          <Link href="/admin/aparencia" className="btn glass">
            Editar aparência
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <div className="metrics">
        {cards.map(([title, , path], i) => {
          const Icon = icons[i];
          return (
            <Link key={title} className="panel" href={"/admin/" + path}>
              <div>
                <Icon size={18} />
                <ArrowUpRight size={15} />
              </div>
              <strong>{totals[i]}</strong>
              <small>{title}</small>
            </Link>
          );
        })}
      </div>
      <h2>Adicionar conteúdo</h2>
      <div className="flex flex-wrap gap-3">
        {[
          ["projetos", "Novo projeto"],
          ["videos", "Novo vídeo"],
          ["fotografias", "Enviar fotos"],
        ].map(([k, t]) => (
          <Link className="btn glass" href={"/admin/" + k + "?novo=1"} key={k}>
            <Plus size={17} />
            {t}
          </Link>
        ))}
      </div>
      <h2>Personalizar o site</h2>
      <div className="flex gap-6 flex-wrap">
        <Link href="/admin/aparencia">Aparência e animações →</Link>
        <Link href="/admin/configuracoes">Marca, contato e SEO →</Link>
        <Link href="/admin/secoes">Textos e visibilidade →</Link>
        <Link href="/admin/recuperar">Alterar senha →</Link>
      </div>
    </>
  );
}
