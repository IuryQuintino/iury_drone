import { z } from "zod";
import { defaultTheme, contrastRatio } from "./theme";
const color = z.string().regex(/^#[a-f0-9]{6}$/i);
const number = (min: number, max: number) => z.number().int().min(min).max(max);
const plain = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^<>]*$/);
const button = plain(60).min(1);
export const appearanceSchema = z
  .strictObject({
    accent: color,
    background: color,
    surface: color,
    foreground: color,
    secondary: color,
    motion: z.enum(["cinema", "suave", "nenhuma"]),
    style: z.enum(["moderna", "classica", "editorial"]),
    position: z.enum(["esquerda", "centro", "direita"]),
    look: z.enum(["filme", "natural", "preto-branco", "alternativa"]),
    radius: number(0, 32),
    strength: number(15, 85),
    focalX: number(0, 100),
    focalY: number(0, 100),
    mobileX: number(0, 100),
    scale: number(75, 110),
    columns: number(2, 4),
    film: z.boolean(),
    whatsapp: z.boolean(),
    social: z.boolean(),
    progress: z.boolean(),
    showQuote: z.boolean(),
    showPortfolio: z.boolean(),
    quote: button,
    headerQuote: plain(28).min(1),
    portfolio: button,
    scroll: button,
    conversation: button,
    emptyPortfolio: plain(300).min(1),
    emptyGallery: plain(300).min(1),
    greeting: plain(420).min(1),
    privacy: plain(10000),
    rights: plain(200),
    footerTag: plain(220),
    videoButton: button,
    contactNotice: plain(400).min(1),
  })
  .refine(
    (t) =>
      [t.foreground, t.secondary, t.accent].every((c) =>
        [t.background, t.surface].every((b) => contrastRatio(c, b) >= 4.5),
      ) && contrastRatio(t.accent, "#041822") >= 4.5,
    {
      message:
        "Aumente o contraste entre os textos, o destaque e os dois fundos. Use fundos escuros e letras claras.",
    },
  );
export function safeTheme(data: unknown) {
  const parsed = appearanceSchema.safeParse({
    ...defaultTheme,
    ...(typeof data === "object" && data ? data : {}),
  });
  return parsed.success ? parsed.data : defaultTheme;
}
