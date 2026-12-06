import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cooperative Tanakra Atlas — Tapis marocains faits main",
    short_name: "Cooperative Tanakra Atlas",
    description:
      "Tapis marocains authentiques tissés main dans l’Atlas. Pièces uniques, certificat d’origine et livraison internationale.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#1C1712",
    lang: "fr",
    dir: "ltr",
    categories: ["shopping", "lifestyle"],
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
