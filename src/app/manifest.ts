import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ToolOut - Free Online Tools",
    short_name: "ToolOut",
    description: "Tools for PDFs, images, resumes, text, code and quizzes. Data handling and account requirements vary by tool.",
    start_url: "/",
    display: "standalone",
    background_color: "#08111f",
    theme_color: "#08111f",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
