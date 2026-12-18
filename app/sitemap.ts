import type { MetadataRoute } from "next"
import { photos } from "@/lib/data"

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fresnel.bhaskar.xyz"

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  {
    url: BASE_URL,
    lastModified: new Date("2026-03-01"),
    changeFrequency: "monthly",
    priority: 1,
  },
  {
    url: `${BASE_URL}/gallery`,
    lastModified: new Date("2026-03-01"),
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    url: `${BASE_URL}/contact`,
    lastModified: new Date("2026-03-01"),
    changeFrequency: "monthly",
    priority: 0.8,
  },
]

async function getDynamicRoutes(): Promise<MetadataRoute.Sitemap> {
  return photos.map((photo) => ({
    url: `${BASE_URL}/gallery/${photo.slug}`,
    lastModified: new Date("2026-03-01"),
    changeFrequency: "monthly",
    priority: 0.7,
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamicRoutes = await getDynamicRoutes()
  return [...STATIC_ROUTES, ...dynamicRoutes]
}