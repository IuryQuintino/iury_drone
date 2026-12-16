"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { modules } from "@/lib/modules";
import {
  Menu,
  X,
  LogOut,
  ArrowUpRight,
  LayoutDashboard,
  PanelsTopLeft,
  Images,
  FolderOpen,
  Film,
  Camera,
  BookImage,
  Tags,
  BriefcaseBusiness,
  Aperture,
  Quote,
  Share2,
  Settings2,
  SwatchBook,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/admin/auth";
const groups: [string, [string, LucideIcon, string?][]][] = [
  ["", [["", LayoutDashboard, "Visão geral"]]],
  [
    "Acervo",
    [
      ["arquivos", Images, "Biblioteca"],
      ["projetos", FolderOpen],
      ["videos", Film],
      ["fotografias", Camera],
      ["albuns", BookImage],
      ["categorias", Tags],
    ],
  ],
  [
    "Conteúdo",
    [
      ["servicos", BriefcaseBusiness],
      ["equipamentos", Aperture],
      ["depoimentos", Quote],
      ["redes-sociais", Share2],
    ],
  ],
  [
    "Site",
    [
      ["aparencia", SwatchBook, "Aparência"],
      ["secoes", PanelsTopLeft],
      ["configuracoes", Settings2],
    ],
  ],
];
export function Sidebar() {
  const [open, toggle] = useState(false),
    path = usePathname();
  return (
    <aside
      className={open ? "show" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="admin-top">
        <Link href="/admin" onClick={() => toggle(false)}>
          <b>IQ</b>
          <span>Estúdio</span>
        </Link>
        <button
          type="button"
          aria-label="Alternar navegação"
          aria-controls="admin-nav"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="admin-nav" aria-label="Painel" onClick={() => toggle(false)}>
        {groups.map(([name, links]) => (
          <div className="nav-group" key={name}>
            {name && <span>{name}</span>}
            {links.map(([key, Icon, title]) => {
              const href = key ? "/admin/" + key : "/admin";
              return (
                <Link
                  key={key}
                  href={href}
                  aria-current={
                    path === href || (key && path.startsWith(href + "/"))
                      ? "page"
                      : undefined
                  }
                >
                  <Icon size={17} />
                  {title || modules[key].label}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="nav-foot">
          <Link href="/" target="_blank">
            <ArrowUpRight size={17} />
            Abrir site
          </Link>
          <form action={logout}>
            <button>
              <LogOut size={17} />
              Sair
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
