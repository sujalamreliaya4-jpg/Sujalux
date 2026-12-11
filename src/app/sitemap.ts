import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL(
        "/",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      ).href,
    },
    {
      url: new URL(
        "/know-me",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      ).href,
    },
    {
      url: new URL(
        "/our-work",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      ).href,
    },
    {
      url: new URL(
        "/contact",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      ).href,
    },
  ];
}
