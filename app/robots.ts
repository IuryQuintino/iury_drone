import { baseUrl } from "@/lib/model";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/admin/"] },
    sitemap: baseUrl() + "/sitemap.xml",
  };
}
