import Navbar from "@/components/navbar"
import { Gallery } from "@/components/gallery"
import { GalleryHeader } from "@/components/gallery-header"
import { SiteFooter } from "@/components/site-footer"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Explore the complete Fresnel photography archive. Filter by discipline, inspect camera notes, or inquire about archival collector prints.",
}

export default function GalleryPage() {
  return (
    <div className="relative z-10 min-h-svh bg-background">
      <Navbar />
      <GalleryHeader />
      <Gallery detailed showSearch showViewControls hideHeader syncUrl />
      <SiteFooter />
    </div>
  )
}
