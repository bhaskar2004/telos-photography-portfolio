import rawPlates from "@/content/plates.json"
import rawBlurMap from "@/lib/blur-placeholders.json"

export interface PhotoExif {
  camera: string
  lens: string
  focalLength: string
  aperture: string
  shutter: string
  iso: number
}

export interface PhotoEdition {
  paper: string
  size: string
  editionSize: string
  available: boolean
}

export interface Photo {
  id: number
  plateCode: string
  src: string
  title: string
  category: string
  series: string
  year: string
  location: string
  description: string
  story: string
  width: number
  height: number
  slug: string
  blurDataURL: string
  exif: PhotoExif
  edition: PhotoEdition
}

const blurMap = rawBlurMap as Record<string, string>

export const photos: Photo[] = rawPlates.map((plate) => ({
  ...plate,
  blurDataURL: blurMap[plate.src] ?? "",
}))

export const PORTRAIT_BLUR_DATA_URL = blurMap["/portrait-about.png"] ?? ""

export function getPhotoBySlug(slug: string): Photo | undefined {
  return photos.find((p) => p.slug === slug)
}

export function getAdjacentPhotos(slug: string): {
  prev: Photo | null
  next: Photo | null
} {
  const index = photos.findIndex((p) => p.slug === slug)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: photos[(index - 1 + photos.length) % photos.length],
    next: photos[(index + 1) % photos.length],
  }
}

export const STUDIO_INFO = {
  name: "Fresnel Photography",
  shortName: "Fresnel",
  email: "photography.fresnel@gmail.com",
  instagram: "https://www.instagram.com/fresnelphotography/",
  portfolio: "https://bhaskar.xyz",
  location: "Bengaluru, India",
  coordinates: "12.9716° N · 77.5946° E",
  responseSla: "24–48 hrs",
  availability: "Open for Q1–Q2 2026 Commissions",
} as const
