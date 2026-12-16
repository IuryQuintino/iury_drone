import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import { mobileName } from "./lib/playback";
const previewHost =
  process.env.NODE_ENV === "development"
    ? mobileName(process.env.IQ_MOBILE_HOST)
    : undefined;

// No Wi-Fi o navegador acessa o Next pelo IPv4 do computador.
// Permita só os endereços locais atribuídos a ele, sem liberar a sub-rede.
function localDevOrigins() {
  const hosts = new Set(["127.0.0.1"]);
  if (previewHost) hosts.add(previewHost);
  try {
    for (const entries of Object.values(networkInterfaces())) {
      for (const nic of entries ?? []) {
        if (nic.internal || nic.family !== "IPv4") continue;
        const [a, b] = nic.address.split(".").map(Number);
        if (
          a === 10 ||
          (a === 192 && b === 168) ||
          (a === 172 && b >= 16 && b <= 31)
        ) {
          hosts.add(nic.address);
        }
      }
    }
  } catch {
    // Em ambientes isolados, o sistema pode restringir a leitura das interfaces.
    console.warn(
      "Sem acesso aos endereços da rede local. Use localhost para testar.",
    );
  }
  return Array.from(hosts);
}
const config: NextConfig = {
  ...(process.env.NODE_ENV === "development"
    ? { allowedDevOrigins: localDevOrigins() }
    : {}),
  ...(previewHost ? { env: { NEXT_PUBLIC_IQ_PREVIEW: previewHost } } : {}),
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' blob: data: https://i.ytimg.com",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' https://www.youtube.com" +
        (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
      "frame-src https://www.youtube-nocookie.com",
      "connect-src 'self'" +
        (process.env.NODE_ENV === "development" ? " ws:" : ""),
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
};
export default config;
