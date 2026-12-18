import { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fresnel Photography",
    short_name: "Fresnel",
    description:
      "Archival photography and cinematic storytelling by Fresnel. Based in Bengaluru, India.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f4ef",
    theme_color: "#191816",
    icons: [
      {
        src: "/favicon.png",
        sizes: "500x500",
        type: "image/png",
      },
    ],
  }
}
