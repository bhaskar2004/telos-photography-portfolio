"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, useScroll, useTransform } from "framer-motion"
import {
  Suspense,
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactElement,
} from "react"
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  Search,
  RotateCcw,
  Columns3,
  LayoutGrid,
  List,
  ZoomIn,
  ZoomOut,
  MapPin,
  Play,
  Pause,
  Maximize,
  Minimize,
} from "lucide-react"
import { type Photo, photos } from "@/lib/data"

const EASE_EXPO = [0.16, 1, 0.3, 1] as const
const GAP = 16
const SLIDESHOW_MS = 4500

type ViewMode = "masonry" | "grid" | "list"
type OrientationFilter = "all" | "landscape" | "portrait"
type SortOrder = "curated" | "newest" | "title"

function useMasonryColumns(items: Photo[], columnCount: number): Photo[][] {
  return useMemo(() => {
    const cols: Photo[][] = Array.from({ length: columnCount }, () => [])
    const heights = new Array<number>(columnCount).fill(0)

    for (const item of items) {
      const shortest = heights.indexOf(Math.min(...heights))
      cols[shortest].push(item)
      heights[shortest] += item.height / item.width
    }

    return cols
  }, [items, columnCount])
}

function useColumnCount(
  containerRef: React.RefObject<HTMLElement | null>,
  itemCount: number
): number {
  const [cols, setCols] = useState(3)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const w = el.offsetWidth
      if (w < 560) setCols(1)
      else if (w < 900) setCols(2)
      else if (w >= 1360 && itemCount >= 8) setCols(4)
      else setCols(3)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [containerRef, itemCount])

  return cols
}

interface UrlSyncState {
  filter: string
  query: string
  orientation: OrientationFilter
  sortBy: SortOrder
  viewMode: ViewMode
}

function GalleryUrlReader({
  categories,
  onSync,
}: {
  categories: string[]
  onSync: (state: UrlSyncState) => void
}) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const cat = searchParams.get("category")
    const q = searchParams.get("q") ?? ""
    const fmt = searchParams.get("format")
    const sort = searchParams.get("sort")
    const view = searchParams.get("view")

    onSync({
      filter: cat && categories.includes(cat) ? cat : "All",
      query: q,
      orientation:
        fmt === "landscape" || fmt === "portrait" ? fmt : "all",
      sortBy:
        sort === "newest" || sort === "title" ? sort : "curated",
      viewMode:
        view === "grid" || view === "list" ? view : "masonry",
    })
  }, [searchParams, categories, onSync])

  return null
}

interface GalleryProps {
  detailed?: boolean
  limit?: number
  showSearch?: boolean
  showViewControls?: boolean
  hideHeader?: boolean
  syncUrl?: boolean
}

export function Gallery({
  detailed = false,
  limit,
  showSearch = false,
  showViewControls = false,
  hideHeader = false,
  syncUrl = false,
}: GalleryProps): ReactElement {
  const router = useRouter()
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [filter, setFilter] = useState("All")
  const [orientation, setOrientation] = useState<OrientationFilter>("all")
  const [sortBy, setSortBy] = useState<SortOrder>("curated")
  const [viewMode, setViewMode] = useState<ViewMode>("masonry")
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(photos.map((p) => p.category)))],
    []
  )

  const applyUrlSync = useCallback((next: UrlSyncState) => {
    setFilter(next.filter)
    setQuery(next.query)
    setOrientation(next.orientation)
    setSortBy(next.sortBy)
    setViewMode(next.viewMode)
  }, [])

  const pushUrlState = useCallback(
    (partial: Partial<UrlSyncState>) => {
      if (!syncUrl) return
      const next: UrlSyncState = {
        filter: partial.filter ?? filter,
        query: partial.query ?? query,
        orientation: partial.orientation ?? orientation,
        sortBy: partial.sortBy ?? sortBy,
        viewMode: partial.viewMode ?? viewMode,
      }
      const params = new URLSearchParams()
      if (next.filter !== "All") params.set("category", next.filter)
      if (next.query.trim()) params.set("q", next.query.trim())
      if (next.orientation !== "all") params.set("format", next.orientation)
      if (next.sortBy !== "curated") params.set("sort", next.sortBy)
      if (next.viewMode !== "masonry") params.set("view", next.viewMode)
      const qs = params.toString()
      router.replace(qs ? `/gallery?${qs}` : "/gallery", { scroll: false })
    },
    [syncUrl, filter, query, orientation, sortBy, viewMode, router]
  )

  // Keyboard shortcut `/` focuses search input on /gallery
  useEffect(() => {
    if (!showSearch) return
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
      if (e.key === "/") {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [showSearch])

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>()
    map.set("All", photos.length)
    for (const p of photos) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1)
    }
    return map
  }, [])

  const filteredPhotos = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = photos.filter((p) => {
      if (filter !== "All" && p.category !== filter) return false
      if (orientation === "landscape" && p.width <= p.height) return false
      if (orientation === "portrait" && p.height <= p.width) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q) ||
        p.plateCode.toLowerCase().includes(q) ||
        p.exif.lens.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      )
    })

    if (sortBy === "newest") {
      return [...matched].sort(
        (a, b) => Number(b.year) - Number(a.year) || b.id - a.id
      )
    }
    if (sortBy === "title") {
      return [...matched].sort((a, b) => a.title.localeCompare(b.title))
    }
    return matched
  }, [filter, orientation, query, sortBy])

  const displayedPhotos = useMemo(
    () => (limit ? filteredPhotos.slice(0, limit) : filteredPhotos),
    [filteredPhotos, limit]
  )

  const columnCount = useColumnCount(containerRef, displayedPhotos.length)
  const masonryCols = useMasonryColumns(displayedPhotos, columnCount)

  const hasActiveFilters =
    filter !== "All" ||
    orientation !== "all" ||
    sortBy !== "curated" ||
    query.trim() !== ""

  const openLightbox = useCallback((index: number) => {
    setSelectedIndex(index)
  }, [])

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null)
  }, [])

  const navigate = useCallback(
    (dir: "prev" | "next") => {
      setSelectedIndex((prev) => {
        if (prev === null || displayedPhotos.length === 0) return null
        const len = displayedPhotos.length
        return dir === "prev"
          ? (prev - 1 + len) % len
          : (prev + 1) % len
      })
    },
    [displayedPhotos.length]
  )

  const resetFilters = () => {
    setFilter("All")
    setOrientation("all")
    setSortBy("curated")
    setQuery("")
    pushUrlState({
      filter: "All",
      orientation: "all",
      sortBy: "curated",
      query: "",
    })
  }

  return (
    <>
      {syncUrl && (
        <Suspense fallback={null}>
          <GalleryUrlReader categories={categories} onSync={applyUrlSync} />
        </Suspense>
      )}

      <section
        id="work"
        aria-label="Photography gallery"
        className={[
          "relative z-10 w-full px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 bg-background",
          hideHeader ? "pt-8 pb-20 md:pb-28" : "py-20 md:py-28",
        ].join(" ")}
      >
        {!hideHeader && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.85, ease: EASE_EXPO }}
            className="w-full mb-10 md:mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6"
          >
            <div>
              <p className="font-mono text-[10px] tracking-[0.45em] uppercase text-muted-foreground mb-3">
                {limit ? "Selected Work" : "Complete Plates"}
              </p>
              <h2 className="font-serif font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tighter leading-[0.88] text-foreground">
                The Archive
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed sm:text-right">
              A curated collection of archival moments, captured across light,
              land, and stillness.
            </p>
          </motion.div>
        )}

        {/* Filter, Search & Layout Controls Toolbar */}
        <div className="w-full mb-8 md:mb-12 space-y-4">
          <div className="flex flex-col gap-4">
            {(showSearch || showViewControls) && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {showSearch && (
                  <search className="w-full sm:w-80 md:w-96">
                    <form
                      onSubmit={(e) => e.preventDefault()}
                      className="relative flex items-center"
                    >
                      <Search
                        className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <label htmlFor="archive-search" className="sr-only">
                        Search archive by title, location, plate code, or series
                      </label>
                      <input
                        ref={searchInputRef}
                        id="archive-search"
                        type="search"
                        value={query}
                        onChange={(e) => {
                          const val = e.target.value
                          setQuery(val)
                          setSelectedIndex(null)
                          pushUrlState({ query: val })
                        }}
                        placeholder="Search title, place, plate…"
                        className="w-full bg-card border border-border rounded-full pl-9 pr-12 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary transition-colors"
                      />
                      {query ? (
                        <button
                          type="button"
                          onClick={() => {
                            setQuery("")
                            pushUrlState({ query: "" })
                          }}
                          aria-label="Clear search"
                          className="compact-target absolute right-3 text-muted-foreground hover:text-foreground p-1 rounded-full"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <kbd
                          aria-hidden="true"
                          className="hidden sm:inline-block absolute right-3.5 font-mono text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm"
                        >
                          /
                        </kbd>
                      )}
                    </form>
                  </search>
                )}

                {showViewControls && (
                  <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
                    <div className="flex items-center">
                      <label htmlFor="orientation-filter" className="sr-only">
                        Filter by orientation
                      </label>
                      <select
                        id="orientation-filter"
                        value={orientation}
                        onChange={(e) => {
                          const val = e.target.value as OrientationFilter
                          setOrientation(val)
                          setSelectedIndex(null)
                          pushUrlState({ orientation: val })
                        }}
                        className="bg-card border border-border rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-foreground hover:border-foreground/45 transition-colors cursor-pointer"
                      >
                        <option value="all">All Formats</option>
                        <option value="landscape">Landscape</option>
                        <option value="portrait">Portrait</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label htmlFor="archive-sort" className="sr-only">
                        Sort plates
                      </label>
                      <select
                        id="archive-sort"
                        value={sortBy}
                        onChange={(e) => {
                          const val = e.target.value as SortOrder
                          setSortBy(val)
                          setSelectedIndex(null)
                          pushUrlState({ sortBy: val })
                        }}
                        className="bg-card border border-border rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-foreground hover:border-foreground/45 transition-colors cursor-pointer"
                      >
                        <option value="curated">Curated Order</option>
                        <option value="newest">Latest Year</option>
                        <option value="title">Title A–Z</option>
                      </select>
                    </div>

                    <div
                      role="group"
                      aria-label="Gallery view layout"
                      className="inline-flex items-center p-1 rounded-full border border-border bg-card"
                    >
                      {[
                        { mode: "masonry" as const, label: "Masonry view", Icon: Columns3 },
                        { mode: "grid" as const, label: "Editorial grid view", Icon: LayoutGrid },
                        { mode: "list" as const, label: "Contact sheet index view", Icon: List },
                      ].map(({ mode, label, Icon }) => {
                        const active = viewMode === mode
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => {
                              setViewMode(mode)
                              pushUrlState({ viewMode: mode })
                            }}
                            aria-label={label}
                            aria-pressed={active}
                            title={label}
                            className={[
                              "compact-target w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                              active
                                ? "bg-foreground text-background"
                                : "text-muted-foreground hover:text-foreground",
                            ].join(" ")}
                          >
                            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Category Pills */}
            <div
              role="group"
              aria-label="Filter archive by category"
              className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap sm:overflow-visible scrollbar-hide"
            >
              {categories.map((cat) => {
                const active = filter === cat
                const count = categoryCounts.get(cat) ?? 0
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setFilter(cat)
                      setSelectedIndex(null)
                      pushUrlState({ filter: cat })
                    }}
                    aria-pressed={active}
                    className={[
                      "inline-flex items-center gap-1.5 px-4 py-2 text-[10px] tracking-[0.25em] uppercase whitespace-nowrap shrink-0",
                      "transition-colors duration-200 rounded-full border font-medium",
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "bg-card/50 text-foreground/75 border-border hover:text-foreground hover:border-foreground/45",
                    ].join(" ")}
                  >
                    <span>{cat}</span>
                    <span
                      className={[
                        "font-mono text-[9px]",
                        active ? "text-background/70" : "text-muted-foreground",
                      ].join(" ")}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {showViewControls && hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
              <p
                aria-live="polite"
                className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground"
              >
                Filtered: {displayedPhotos.length} of {photos.length} plates matching
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.25em] uppercase text-primary hover:underline"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {displayedPhotos.length === 0 ? (
          <div className="w-full py-20 px-6 border border-border bg-card/50 text-center space-y-5">
            <p className="font-serif text-2xl sm:text-3xl text-foreground">
              No plates match your selection.
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Try clearing your search term, changing orientation filter, or
              switching back to all archive disciplines.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-[10px] tracking-[0.3em] uppercase font-bold hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset all filters
            </button>
          </div>
        ) : viewMode === "list" && showViewControls ? (
          /* Contact Sheet Index List View */
          <div className="w-full border-t border-border divide-y divide-border">
            {displayedPhotos.map((photo, idx) => (
              <article
                key={photo.id}
                id={photo.slug}
                className="group py-4 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center hover:bg-card/50 px-2 sm:px-4 transition-colors"
              >
                <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={`Preview ${photo.title} in lightbox`}
                    className="relative w-20 h-16 sm:w-24 sm:h-18 shrink-0 overflow-hidden bg-muted border border-border cursor-zoom-in"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.description}
                      fill
                      sizes="96px"
                      placeholder={photo.blurDataURL ? "blur" : "empty"}
                      blurDataURL={photo.blurDataURL || undefined}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                  <div className="min-w-0">
                    <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-primary font-semibold block">
                      {photo.plateCode} · {photo.category}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-foreground truncate mt-0.5">
                      {photo.title}
                    </h3>
                    <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground truncate mt-0.5">
                      {photo.series}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span className="truncate">{photo.location}</span>
                </div>

                <div className="md:col-span-2 font-mono text-[10px] tracking-[0.15em] uppercase text-foreground/80">
                  {photo.exif.focalLength} · {photo.exif.aperture} · ISO {photo.exif.iso}
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    className="px-3.5 py-2 rounded-full border border-border text-[10px] font-mono tracking-[0.2em] uppercase text-foreground hover:border-foreground/50 transition-colors"
                  >
                    Inspect
                  </button>
                  <Link
                    href={`/gallery/${photo.slug}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-foreground text-background text-[10px] font-mono tracking-[0.2em] uppercase font-semibold hover:opacity-90 transition-opacity"
                  >
                    Dossier
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : viewMode === "grid" && showViewControls ? (
          /* Editorial Uniform Card Grid View */
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPhotos.map((photo, idx) => (
              <article
                key={photo.id}
                id={photo.slug}
                className="group bg-card border border-border flex flex-col overflow-hidden hover:border-foreground/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`Open ${photo.title} in lightbox`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-muted cursor-zoom-in block text-left"
                >
                  <Image
                    src={photo.src}
                    alt={photo.description}
                    fill
                    quality={85}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading={idx < 3 ? "eager" : "lazy"}
                    placeholder={photo.blurDataURL ? "blur" : "empty"}
                    blurDataURL={photo.blurDataURL || undefined}
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 text-white backdrop-blur-sm font-mono text-[9px] tracking-[0.22em] uppercase">
                    {photo.plateCode}
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4 border-t border-border">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.25em] uppercase text-muted-foreground mb-1.5">
                      <span>{photo.category}</span>
                      <span>{photo.year}</span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-foreground">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {photo.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-3">
                    <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground truncate">
                      {photo.location}
                    </span>
                    <Link
                      href={`/gallery/${photo.slug}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.2em] uppercase font-semibold text-foreground hover:text-primary shrink-0"
                    >
                      Plate Details
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Default True Masonry View */
          <div
            ref={containerRef}
            className="w-full"
            style={{ display: "flex", gap: GAP, alignItems: "flex-start" }}
          >
            {masonryCols.map((col, colIdx) => (
              <div
                key={`col-${colIdx}`}
                style={{ flex: 1, display: "flex", flexDirection: "column", gap: GAP }}
              >
                {col.map((photo) => {
                  const globalIndex = displayedPhotos.indexOf(photo)
                  return (
                    <GalleryItem
                      key={photo.id}
                      photo={photo}
                      globalIndex={globalIndex}
                      detailed={detailed}
                      onOpen={() => openLightbox(globalIndex)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {/* Section Footer Row */}
        <div className="w-full mt-14 md:mt-20 flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-border/70">
          <p
            aria-live="polite"
            aria-atomic="true"
            className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground"
          >
            Showing {displayedPhotos.length} of {photos.length}{" "}
            {photos.length === 1 ? "plate" : "plates"}
          </p>

          {limit ? (
            <Link
              href="/gallery"
              className="group inline-flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase font-bold text-foreground border-b border-foreground/25 pb-1.5 hover:border-foreground transition-all duration-200"
            >
              View full archive ({photos.length})
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <Link
              href="/contact?subject=print"
              className="group inline-flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase font-bold text-foreground border-b border-foreground/25 pb-1.5 hover:border-foreground transition-all duration-200"
            >
              Inquire about archival prints
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </section>

      <Lightbox
        photos={displayedPhotos}
        selectedIndex={selectedIndex}
        onClose={closeLightbox}
        onNavigate={navigate}
        onSelect={setSelectedIndex}
      />
    </>
  )
}

interface GalleryItemProps {
  photo: Photo
  globalIndex: number
  detailed?: boolean
  onOpen: () => void
}

function GalleryItem({ photo, globalIndex, detailed, onOpen }: GalleryItemProps) {
  const ref = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const imgY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"])

  const displayIndex = String(globalIndex + 1).padStart(2, "0")
  const aspectRatio = photo.width / photo.height

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.75, delay: (globalIndex % 3) * 0.05, ease: EASE_EXPO }}
      whileHover={{ y: -4, transition: { duration: 0.35, ease: EASE_EXPO } }}
      className="group relative overflow-hidden bg-muted/30 rounded-sm shadow-sm hover:shadow-xl transition-shadow duration-500 border border-border/50"
      style={{ aspectRatio }}
      id={photo.slug}
    >
      <span
        aria-hidden="true"
        className={[
          "absolute top-3.5 left-3.5 z-20 px-2.5 py-1 bg-black/65 text-white backdrop-blur-sm font-mono text-[9px] tracking-[0.22em] uppercase pointer-events-none",
          "transition-opacity duration-300",
          "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
        ].join(" ")}
      >
        {photo.plateCode}
      </span>

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${photo.title} in lightbox`}
        className="relative block w-full h-full text-left cursor-zoom-in focus-visible:outline-offset-[-3px]"
      >
        <motion.div
          style={{ y: imgY, scale: 1.08 }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <Image
            src={photo.src}
            alt={photo.description}
            fill
            quality={85}
            sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, (max-width: 1360px) 33vw, 25vw"
            loading={globalIndex < 3 ? "eager" : "lazy"}
            fetchPriority={globalIndex === 0 ? "high" : undefined}
            placeholder={photo.blurDataURL ? "blur" : "empty"}
            blurDataURL={photo.blurDataURL || undefined}
            className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.04]"
          />
        </motion.div>

        <div
          className={[
            "absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 z-10",
            "transition-opacity duration-300",
            "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
          ].join(" ")}
          aria-hidden="true"
        />

        <div
          className={[
            "absolute bottom-0 inset-x-0 z-20 p-4 sm:p-5 pr-16 sm:pr-16",
            "transition-all duration-300",
            "opacity-100 translate-y-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0",
          ].join(" ")}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-white/75">
              {displayIndex} · {photo.category} · {photo.location}
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl tracking-tight leading-tight text-white">
            {photo.title}
          </h3>
          {detailed && (
            <p className="mt-1.5 text-xs text-white/75 leading-relaxed line-clamp-2">
              {photo.description}
            </p>
          )}
        </div>
      </button>

      <Link
        href={`/gallery/${photo.slug}`}
        aria-label={`View details and EXIF data for ${photo.title}`}
        title="View plate details & EXIF"
        className={[
          "absolute bottom-4 right-4 z-30 w-9 h-9 rounded-full border border-white/30 bg-black/60 backdrop-blur-md text-white",
          "flex items-center justify-center hover:bg-white hover:text-black transition-all duration-200",
          "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
        ].join(" ")}
      >
        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </motion.article>
  )
}

interface LightboxProps {
  photos: Photo[]
  selectedIndex: number | null
  onClose: () => void
  onNavigate: (dir: "prev" | "next") => void
  onSelect: (index: number) => void
}

const MIN_SWIPE = 48

function Lightbox({
  photos,
  selectedIndex,
  onClose,
  onNavigate,
  onSelect,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const filmstripRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const pressedOutside = useRef(false)
  const [zoomState, setZoomState] = useState<{ index: number | null; zoomed: boolean }>({
    index: null,
    zoomed: false,
  })
  const [playing, setPlaying] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const zoomed = zoomState.index === selectedIndex && zoomState.zoomed
  const photo = selectedIndex !== null ? photos[selectedIndex] : null

  useEffect(() => {
    if (selectedIndex !== null && filmstripRef.current) {
      const btn = filmstripRef.current.children[selectedIndex] as HTMLElement | undefined
      btn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
    }
  }, [selectedIndex])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selectedIndex !== null && photo && !dialog.open) {
      dialog.showModal()
    } else if ((selectedIndex === null || !photo) && dialog.open) {
      setPlaying(false)
      if (document.fullscreenElement === dialog) {
        document.exitFullscreen().catch(() => {})
      }
      dialog.close()
    }
  }, [selectedIndex, photo])

  // Slideshow timer
  useEffect(() => {
    if (!playing || selectedIndex === null || photos.length <= 1) return
    const timer = setInterval(() => {
      onNavigate("next")
    }, SLIDESHOW_MS)
    return () => clearInterval(timer)
  }, [playing, selectedIndex, photos.length, onNavigate])

  // Fullscreen sync
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === dialogRef.current)
    }
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    if (selectedIndex === null) return
    const handle = (e: globalThis.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        setPlaying(false)
        onNavigate("prev")
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        setPlaying(false)
        onNavigate("next")
      }
    }
    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [selectedIndex, onNavigate])

  const toggleFullscreen = async () => {
    const dialog = dialogRef.current
    if (!dialog) return
    try {
      if (document.fullscreenElement === dialog) {
        await document.exitFullscreen()
      } else if (dialog.requestFullscreen) {
        await dialog.requestFullscreen()
      }
    } catch {
      // ignore unsupported fullscreen requests
    }
  }

  const onTouchStart = (e: React.TouchEvent) => {
    if (zoomed) return
    touchStartX.current = e.targetTouches[0].clientX
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (zoomed || touchStartX.current === null) return
    const dx = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(dx) >= MIN_SWIPE) {
      setPlaying(false)
      onNavigate(dx > 0 ? "next" : "prev")
    }
    touchStartX.current = null
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={photo ? "lightbox-title" : undefined}
      aria-label={photo ? undefined : "Image lightbox"}
      onClose={() => {
        setPlaying(false)
        onClose()
      }}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === dialogRef.current
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && e.target === dialogRef.current) {
          onClose()
        }
        pressedOutside.current = false
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-black/95 text-white p-0 border-0 backdrop:bg-black/90 open:flex open:flex-col open:justify-between"
    >
      {selectedIndex !== null && photo && (
        <>
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 sm:py-4 shrink-0 border-b border-white/10">
            <div>
              <p className="font-mono text-[9px] tracking-[0.35em] uppercase text-white/60">
                {photo.plateCode} · {photo.category} · {photo.location}
              </p>
              <p className="font-mono text-xs tracking-[0.2em] text-white mt-0.5">
                {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(photos.length).padStart(2, "0")}
                {playing && (
                  <span className="ml-2 text-[9px] tracking-[0.25em] uppercase text-emerald-400">
                    · Slideshow
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-pressed={playing}
                  aria-label={playing ? "Pause exhibition slideshow" : "Play exhibition slideshow"}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/25 bg-white/10 text-[10px] font-mono tracking-[0.2em] uppercase text-white hover:bg-white hover:text-black transition-colors"
                >
                  {playing ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Slideshow</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setZoomState((prev) => ({
                  index: selectedIndex,
                  zoomed: !(prev.index === selectedIndex && prev.zoomed),
                }))}
                aria-pressed={zoomed}
                aria-label={zoomed ? "Fit image to screen" : "Zoom image"}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/25 bg-white/10 text-[10px] font-mono tracking-[0.2em] uppercase text-white hover:bg-white hover:text-black transition-colors"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">Fit</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">Zoom</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white hover:text-black transition-colors"
              >
                {isFullscreen ? (
                  <Minimize className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              <Link
                href={`/contact?subject=print&plate=${photo.slug}`}
                onClick={onClose}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/25 bg-white/10 text-[10px] font-mono tracking-[0.2em] uppercase text-white hover:bg-white hover:text-black transition-colors"
              >
                Acquire Print
              </Link>

              <Link
                href={`/gallery/${photo.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-black text-[10px] font-mono tracking-[0.2em] uppercase font-bold hover:bg-white/90 transition-colors"
              >
                Plate Details
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>

              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-full border border-white/25 bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Stage */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-16 py-3 overflow-auto">
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                onNavigate("prev")
              }}
              aria-label="Previous photo"
              className="hidden sm:flex fixed left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/25 bg-white/10 backdrop-blur-md items-center justify-center hover:bg-white hover:text-black transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center justify-center max-w-6xl w-full my-auto">
              <div
                onClick={() => setZoomState((prev) => ({
                  index: selectedIndex,
                  zoomed: !(prev.index === selectedIndex && prev.zoomed),
                }))}
                className={[
                  "relative flex items-center justify-center overflow-hidden rounded-sm shadow-2xl transition-transform duration-300",
                  zoomed ? "cursor-zoom-out scale-[1.25] my-12" : "cursor-zoom-in",
                ].join(" ")}
              >
                <Image
                  key={photo.id}
                  src={photo.src}
                  alt={photo.description}
                  width={photo.width}
                  height={photo.height}
                  quality={90}
                  fetchPriority="high"
                  placeholder={photo.blurDataURL ? "blur" : "empty"}
                  blurDataURL={photo.blurDataURL || undefined}
                  className="max-h-[50svh] sm:max-h-[58svh] w-auto max-w-full h-auto object-contain"
                />
              </div>

              <div className="mt-4 text-center max-w-2xl px-2">
                <h2
                  id="lightbox-title"
                  className="font-serif text-xl sm:text-2xl md:text-3xl tracking-tight text-white"
                >
                  {photo.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-white/75 leading-relaxed line-clamp-2">
                  {photo.description}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.2em] uppercase text-white/55">
                  {photo.exif.camera} · {photo.exif.focalLength} · {photo.exif.aperture} ·{" "}
                  {photo.exif.shutter} · ISO {photo.exif.iso}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                onNavigate("next")
              }}
              aria-label="Next photo"
              className="hidden sm:flex fixed right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/25 bg-white/10 backdrop-blur-md items-center justify-center hover:bg-white hover:text-black transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom Filmstrip */}
          <div className="px-4 sm:px-8 py-3 border-t border-white/10 flex items-center justify-between gap-3 shrink-0 bg-black/60">
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                onNavigate("prev")
              }}
              aria-label="Previous photo"
              className="sm:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full border border-white/25 text-xs uppercase tracking-wider shrink-0"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Prev
            </button>

            <div
              ref={filmstripRef}
              className="flex items-center gap-2 overflow-x-auto scrollbar-hide mx-auto py-1"
              role="group"
              aria-label={`Filmstrip navigation (${selectedIndex + 1} of ${photos.length})`}
            >
              {photos.map((item, i) => {
                const active = i === selectedIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false)
                      onSelect(i)
                    }}
                    aria-label={`Go to ${item.title}`}
                    aria-current={active ? "true" : undefined}
                    className={[
                      "compact-target relative w-11 h-8 sm:w-12 sm:h-9 shrink-0 overflow-hidden rounded-xs border transition-all",
                      active
                        ? "border-white ring-2 ring-white/50 scale-105 opacity-100"
                        : "border-white/20 opacity-45 hover:opacity-85",
                    ].join(" ")}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="48px"
                      placeholder={item.blurDataURL ? "blur" : "empty"}
                      blurDataURL={item.blurDataURL || undefined}
                      className="object-cover"
                    />
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                onNavigate("next")
              }}
              aria-label="Next photo"
              className="sm:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full border border-white/25 text-xs uppercase tracking-wider shrink-0"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}

export default Gallery