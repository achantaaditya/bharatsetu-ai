import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://bharatsetu-ai-ten.vercel.app";
  const routes = [
    "",
    "/services",
    "/complaints",
    "/complaints/new",
    "/assistant",
    "/impact",
    "/innovation",
    "/agriculture",
    "/healthcare",
    "/education",
    "/financial-inclusion",
    "/sustainability",
    "/login",
    "/register",
    "/dashboard",
    "/profile",
    "/notifications"
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : route.startsWith("/services") || route.startsWith("/complaints") ? 0.9 : 0.8
  }));
}
