import type { MetadataRoute } from "next";
import { company } from "@/content/company";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: company.name,
    short_name: company.name,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#0f5a3c",
    icons: [
      { src: "/brand/app-icon-180.png", sizes: "180x180", type: "image/png" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
