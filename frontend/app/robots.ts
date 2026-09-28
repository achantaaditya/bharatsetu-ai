import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/officer/"]
      }
    ],
    sitemap: "https://bharatsetu-ai-ten.vercel.app/sitemap.xml"
  };
}
