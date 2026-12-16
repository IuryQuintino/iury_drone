import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import { baseUrl } from "@/lib/model";
export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: "Iury Quintino | Drone & Audiovisual",
  icons: { icon: "/marca/quadrada.webp", apple: "/marca/quadrada.webp" },
};
export const viewport: Viewport = { themeColor: "#040D17" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
