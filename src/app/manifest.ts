import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DECHIVE",
    short_name: "DECHIVE",
    description:
      "AI creates. Humans verify. What changes in AI, how to use it, and the knowledge behind it.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfbf8",
    theme_color: "#0f1f2e",
    icons: [
      {
        src: "/icons/dechive-icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/dechive-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
