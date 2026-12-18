import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const ROOT = process.cwd()
const PLATES_PATH = path.join(ROOT, "content", "plates.json")
const BLUR_OUT_PATH = path.join(ROOT, "lib", "blur-placeholders.json")
const PUBLIC_DIR = path.join(ROOT, "public")

async function createBlurDataUrl(filePath) {
  const buf = await sharp(filePath)
    .resize(18, 18, { fit: "inside" })
    .webp({ quality: 45 })
    .toBuffer()
  return `data:image/webp;base64,${buf.toString("base64")}`
}

async function main() {
  const raw = fs.readFileSync(PLATES_PATH, "utf8")
  const plates = JSON.parse(raw)

  const seenIds = new Set()
  const seenSlugs = new Set()
  const seenCodes = new Set()
  const blurMap = {}
  let dimensionsUpdated = false

  for (const plate of plates) {
    if (seenIds.has(plate.id)) {
      throw new Error(`Duplicate plate id: ${plate.id}`)
    }
    if (seenSlugs.has(plate.slug)) {
      throw new Error(`Duplicate plate slug: ${plate.slug}`)
    }
    if (seenCodes.has(plate.plateCode)) {
      throw new Error(`Duplicate plateCode: ${plate.plateCode}`)
    }
    seenIds.add(plate.id)
    seenSlugs.add(plate.slug)
    seenCodes.add(plate.plateCode)

    const relSrc = plate.src.startsWith("/") ? plate.src.slice(1) : plate.src
    const absImg = path.join(PUBLIC_DIR, relSrc)
    if (!fs.existsSync(absImg)) {
      throw new Error(`Missing image asset for ${plate.slug}: ${absImg}`)
    }

    const meta = await sharp(absImg).metadata()
    if (meta.width && meta.height) {
      if (plate.width !== meta.width || plate.height !== meta.height) {
        console.log(
          `Updated dimensions for ${plate.slug}: ${plate.width}x${plate.height} -> ${meta.width}x${meta.height}`
        )
        plate.width = meta.width
        plate.height = meta.height
        dimensionsUpdated = true
      }
    }

    blurMap[plate.src] = await createBlurDataUrl(absImg)
  }

  // Also generate blur placeholder for the studio portrait
  const portraitSrc = "/portrait-about.png"
  const portraitPath = path.join(PUBLIC_DIR, "portrait-about.png")
  if (fs.existsSync(portraitPath)) {
    blurMap[portraitSrc] = await createBlurDataUrl(portraitPath)
  }

  if (dimensionsUpdated) {
    fs.writeFileSync(PLATES_PATH, JSON.stringify(plates, null, 2) + "\n", "utf8")
  }

  fs.writeFileSync(BLUR_OUT_PATH, JSON.stringify(blurMap, null, 2) + "\n", "utf8")
  console.log(
    `Archive synced: ${plates.length} plates validated, ${Object.keys(blurMap).length} blur placeholders written to lib/blur-placeholders.json`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
