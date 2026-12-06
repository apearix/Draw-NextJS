import type { MetadataRoute } from "next";
import { fetchPublicFeedServer } from "@/lib/services/drawApi";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://draw.apearix.com";
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/submit`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const feed = await fetchPublicFeedServer({ limit: 48, page: 1 });
  const seenCreators = new Set<string>();
  const dynamicRoutes: MetadataRoute.Sitemap = [];

  for (const item of feed.items) {
    dynamicRoutes.push({
      url: `${baseUrl}/illustrations/${item.slug}`,
      lastModified: new Date(item.created_at),
      changeFrequency: "weekly",
      priority: 0.85,
    });

    if (item.author?.username && !seenCreators.has(item.author.username)) {
      seenCreators.add(item.author.username);
      dynamicRoutes.push({
        url: `${baseUrl}/u/${item.author.username}`,
        lastModified,
        changeFrequency: "weekly",
        priority: 0.65,
      });
    }
  }

  return [...staticRoutes, ...dynamicRoutes];
}
