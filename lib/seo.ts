import type { Metadata } from "next";
import { type Settings, mediaUrl } from "./model";
export function seo(
  s: Settings,
  path: string,
  title?: string,
  description?: string,
  cover?: string,
): Metadata {
  const name = title ? title + " | " + s.brand : s.seo_title;
  const text = description?.slice(0, 180) || s.seo_description;
  const image = cover || s.share || s.square;
  return {
    title: name,
    description: text,
    alternates: { canonical: path },
    openGraph: {
      title: name,
      description: text,
      url: path,
      siteName: s.brand,
      locale: "pt_BR",
      type: "website",
      images: [
        {
          url: image ? mediaUrl(image) : "/marca/quadrada.webp",
          alt: title || s.brand,
        },
      ],
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: name,
      description: text,
      images: [image ? mediaUrl(image) : "/marca/quadrada.webp"],
    },
    icons: {
      icon: s.square ? mediaUrl(s.square, 240) : "/marca/quadrada.webp",
    },
  };
}
