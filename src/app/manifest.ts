import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EnergyFlow",
    short_name: "EnergyFlow",
    description: "Personal sleep and energy level coach",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#0B1026",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
