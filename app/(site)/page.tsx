import { site } from "@/lib/db";
import { baseUrl, section, ig, mediaUrl } from "@/lib/model";
import { seo } from "@/lib/seo";
import { Hero } from "@/components/hero";
import { Section } from "@/components/sections";
export async function generateMetadata() {
  return seo((await site([])).settings, "/");
}
export default async function Home() {
  const d = await site(
    [
      "services",
      "categories",
      "equipment",
      "projects",
      "videos",
      "photos",
      "testimonials",
      "social_posts",
    ],
    undefined,
    true,
  );
  const s = d.settings,
    h = section(d, "inicio");
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.brand.split("|")[0].trim(),
    url: baseUrl(),
    jobTitle: "Fotógrafo aéreo e produtor audiovisual",
    sameAs: [ig(s)],
    image:
      baseUrl() + (s.portrait ? mediaUrl(s.portrait) : "/marca/quadrada.webp"),
    makesOffer: d.services.map((x) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: x.title,
        areaServed: s.region?.split(",").map((t) => t.trim()),
      },
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      {h ? (
        <Hero
          section={h}
          s={s}
          portfolio={!!section(d, "portfolio")}
          contact={!!section(d, "contato")}
        />
      ) : (
        <h1 id="inicio" className="pt-32 wrap">
          {s.brand}
        </h1>
      )}
      <div id="explorar">
        {d.site_sections.map((x) => (
          <Section key={x.id} k={x.code!} home site={d} />
        ))}
      </div>
    </>
  );
}
