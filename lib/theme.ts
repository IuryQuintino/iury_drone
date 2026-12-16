import type { CSSProperties } from "react";
import type { Settings } from "./model";
export const defaultTheme = {
  accent: "#00DCDD",
  background: "#040D17",
  surface: "#09212E",
  foreground: "#F5F7FA",
  secondary: "#AFBDCD",
  motion: "cinema",
  style: "moderna",
  position: "esquerda",
  look: "filme",
  radius: 9,
  strength: 42,
  focalX: 50,
  focalY: 44,
  mobileX: 53,
  scale: 100,
  columns: 3,
  film: true,
  whatsapp: true,
  social: true,
  progress: true,
  showQuote: true,
  showPortfolio: true,
  quote: "Solicite um orçamento",
  headerQuote: "Solicitar orçamento",
  portfolio: "Explore meu portfólio",
  scroll: "Role para explorar",
  conversation: "Conversar sobre um projeto",
  emptyPortfolio: "Os próximos projetos serão publicados aqui.",
  emptyGallery: "As próximas fotografias serão publicadas aqui.",
  greeting:
    "Olá, Iury! Conheci seu trabalho pelo site e gostaria de solicitar um orçamento.",
  privacy: "",
  rights: "",
  footerTag: "",
  videoButton: "Ver vídeo de abertura",
  contactNotice:
    "Você vai revisar a mensagem no WhatsApp antes de enviar. O site não salva este formulário.",
};
export type Theme = typeof defaultTheme;
export function theme(s: Settings): Theme {
  return { ...defaultTheme, ...s.appearance };
}
export function backgroundUrl(s: Settings, admin = false) {
  if (s.cover)
    return (
      (admin ? "/admin/arquivo/" : "/media/") +
      s.cover +
      "?w=" +
      (admin ? 800 : 1920)
    );
  return s.appearance?.look === "alternativa"
    ? "/montanhas-ia.webp"
    : "/montanhas.webp";
}
export function palette(t: Theme): CSSProperties {
  const filter =
    t.look === "natural"
      ? "none"
      : t.look === "preto-branco"
        ? "grayscale(1) contrast(1.16)"
        : t.look === "alternativa"
          ? "saturate(.94) contrast(1.03)"
          : "contrast(1.14) saturate(1.28) brightness(.97)";
  return {
    "--ink": t.background,
    "--white": t.foreground,
    "--muted": t.secondary,
    "--cyan": t.accent,
    "--depth": t.surface,
    "--curve": t.radius + "px",
    "--light-cut": t.strength / 100,
    "--camera-x": t.focalX + "%",
    "--camera-y": t.focalY + "%",
    "--camera-mobile": t.mobileX + "%",
    "--title-scale": t.scale / 100,
    "--gallery-columns": t.columns,
    "--treatment": filter,
    "--display":
      t.style === "editorial"
        ? "Georgia,serif"
        : t.style === "classica"
          ? "Arial,sans-serif"
          : '"Manrope Variable",Arial,sans-serif',
  } as CSSProperties;
}
export function contrastRatio(a: string, b: string) {
  const lum = (s: string) =>
    [1, 3, 5]
      .map((i) => parseInt(s.slice(i, i + 2), 16) / 255)
      .map((n) =>
        n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4),
      )
      .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
