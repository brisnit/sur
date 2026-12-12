import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sur — The Ritual of Adventure",
    short_name: "Sur",
    description: "Films, athletes, community and coffee from Southern California. Concept demonstration.",
    id: "/",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#15110d",
    theme_color: "#15110d",
    categories: ["food", "lifestyle", "sports"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Order coffee", short_name: "Order", url: "/order", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Ritual Club card", short_name: "Club", url: "/club", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "The Lineup", short_name: "Lineup", url: "/lineup", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
