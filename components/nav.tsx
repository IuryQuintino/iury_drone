"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ig, wa, mediaUrl, type Settings, type Item } from "@/lib/model";
import { theme } from "@/lib/theme";
import { Whats, Instagram } from "./icons";
type Props = { s: Settings; visible: Item[] };
const links = [
  ["inicio", "Início"],
  ["portfolio", "Portfólio"],
  ["servicos", "Serviços"],
  ["sobre", "Sobre"],
  ["equipamentos", "Equipamentos"],
  ["contato", "Contato"],
  ["galeria", "Galeria"],
];
// Uma âncora de documento resolve o destino depois de receber a home, mesmo sem o roteador hidratado.
function Destination({
  code,
  children,
  ...attrs
}: {
  code: string;
  children: React.ReactNode;
  className?: string;
  "aria-current"?: "page";
  "aria-label"?: string;
}) {
  const pathname = usePathname();
  if (code === "inicio" || code === "equipamentos") {
    const href =
      code === "equipamentos"
        ? "/#equipamentos"
        : pathname === "/"
          ? "/#inicio"
          : "/";
    return (
      <a {...attrs} href={href}>
        {children}
      </a>
    );
  }
  return (
    <Link {...attrs} href={"/" + code}>
      {children}
    </Link>
  );
}
export function Logo({ s }: { s: Settings }) {
  return (
    <Destination
      code="inicio"
      className={s.logo ? "logo custom" : "logo"}
      aria-label={s.brand + " — página inicial"}
    >
      {s.logo ? (
        <img src={mediaUrl(s.logo, 800)} alt={s.brand} />
      ) : (
        <Image
          src="/marca/horizontal.webp"
          alt={s.brand}
          width={2048}
          height={682}
          sizes="(max-width:940px) 300px, 470px"
          loading="eager"
          fetchPriority="high"
        />
      )}
    </Destination>
  );
}
function MenuItems({
  visible,
  active,
  footer = false,
}: {
  visible: Item[];
  active?: string;
  footer?: boolean;
}) {
  return links.map(([k, label]) => {
    const section = visible.find((row) => row.code === k);
    if (section?.nav_hidden || (!section && k !== "inicio")) return null;
    return (
      <Destination
        code={k}
        key={k}
        className={k === "galeria" && !footer ? "mobile-link" : undefined}
        aria-current={active === k ? "page" : undefined}
      >
        {section?.nav_label || label}
      </Destination>
    );
  });
}
export function Navigation({ s, visible }: Props) {
  const pathname = usePathname();
  const t = theme(s);
  const toggle = useRef<HTMLDetailsElement>(null);
  const [scrolled, scroll] = useState(false),
    [hash, change] = useState("");
  useEffect(() => {
    const onScroll = () => {
      scroll(window.scrollY > 42);
      const y = document
        .getElementById("equipamentos")
        ?.getBoundingClientRect();
      change(y && y.top < 160 && y.bottom > 160 ? "equipamentos" : "");
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && toggle.current?.open) {
        toggle.current.open = false;
        toggle.current.querySelector("summary")?.focus();
      }
    };
    const outside = (e: PointerEvent) => {
      if (
        toggle.current?.open &&
        e.target instanceof Element &&
        !e.target.closest(".topinner")
      )
        toggle.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, [pathname]);
  const active = pathname === "/" ? hash || "inicio" : pathname.split("/")[1];
  const contact = visible.some((x) => x.code === "contato")
    ? "/contato"
    : wa(s);
  return (
    <header
      className={"topbar " + (scrolled || pathname !== "/" ? "solid" : "")}
    >
      <div
        className="wrap topinner"
        onClick={(e) => {
          if (toggle.current && (e.target as HTMLElement).closest("a"))
            toggle.current.open = false;
        }}
      >
        <Logo s={s} />
        {/* O controle nativo responde mesmo antes da inicialização do React. */}
        <details className="menu-toggle" ref={toggle} suppressHydrationWarning>
          <summary className="burger" aria-controls="links">
            <span className="when-closed">
              <Menu aria-hidden="true" />
              <span className="sr-only">Abrir menu</span>
            </span>
            <span className="when-open">
              <X aria-hidden="true" />
              <span className="sr-only">Fechar menu</span>
            </span>
          </summary>
        </details>
        <nav aria-label="Principal" id="links">
          <MenuItems visible={visible} active={active} />
          {t.showQuote && (
            <Link className="mobile-link mobile-cta" href={contact}>
              {t.headerQuote}{" "}
              <ArrowUpRight
                size={16}
                className="inline-block"
                aria-hidden="true"
              />
            </Link>
          )}
        </nav>
        {t.showQuote && (
          <Link href={contact} className="btn headercta">
            {t.headerQuote} <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      {t.progress && <div aria-hidden="true" className="progress-line" />}
    </header>
  );
}
export function Footer({ s, visible }: Props) {
  const t = theme(s);
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="footerlinks">
            <div>
              <Logo s={s} />
              <p>{t.footerTag || s.slogan}</p>
            </div>
            <nav aria-label="Rodapé">
              <MenuItems visible={visible} footer />
            </nav>
            <div className="flex flex-col gap-4">
              <a href={ig(s)}>
                <Instagram /> Instagram
              </a>
              <a href={wa(s)}>
                <Whats /> WhatsApp
              </a>
              {s.email && <a href={"mailto:" + s.email}>{s.email}</a>}
            </div>
          </div>
          {s.footer && <p className="whitespace-pre-line">{s.footer}</p>}
          <div className="copyright">
            <span>
              © {new Date().getFullYear()} {t.rights || s.brand}
            </span>
            <Link href="/privacidade">Política de Privacidade</Link>
          </div>
        </div>
      </footer>
      {t.whatsapp && (
        <a
          className="floating"
          aria-label="Conversar pelo WhatsApp"
          href={wa(s)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Whats size={27} />
        </a>
      )}
    </>
  );
}
