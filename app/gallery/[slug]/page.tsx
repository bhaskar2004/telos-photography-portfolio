import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Navbar from "@/components/navbar"
import { SiteFooter } from "@/components/site-footer"
import { PhotoDetailView } from "@/components/photo-detail-view"
import { getAdjacentPhotos, getPhotoBySlug, photos } from "@/lib/data"

interface PhotoPageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return photos.map((photo) => ({ slug: photo.slug }))
}

export async function generateMetadata({
  params,
}: PhotoPageProps): Promise<Metadata> {
  const { slug } = await params
  const photo = getPhotoBySlug(slug)
  if (!photo) {
    return { title: "Plate Not Found" }
  }

  return {
    title: `${photo.title} (${photo.plateCode})`,
    description: photo.description,
    alternates: {
      canonical: `/gallery/${photo.slug}`,
    },
    openGraph: {
      title: `${photo.title} | Fresnel Photography`,
      description: photo.description,
      url: `https://fresnel.bhaskar.xyz/gallery/${photo.slug}`,
      images: [
        {
          url: photo.src,
          width: photo.width,
          height: photo.height,
          alt: photo.description,
        },
      ],
    },
  }
}

export default async function PhotoDetailPage({ params }: PhotoPageProps) {
  const { slug } = await params
  const photo = getPhotoBySlug(slug)

  if (!photo) {
    notFound()
  }

  const index = photos.findIndex((p) => p.slug === slug)
  const { prev, next } = getAdjacentPhotos(slug)

  return (
    <div className="min-h-svh">
      <Navbar />
      <PhotoDetailView
        photo={photo}
        prevPhoto={prev}
        nextPhoto={next}
        index={index}
        total={photos.length}
      />
      <SiteFooter />
    </div>
  )
}
