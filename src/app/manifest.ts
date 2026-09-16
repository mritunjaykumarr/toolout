import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ToolOut — #1 Free Online Tools: ATS Resume Builder, PDF Editor & QR Studio",
    short_name: "ToolOut",
    description:
      "100% free, private online tools with zero sign-up. AI ATS resume builder, Harvard templates, in-browser PDF editor, custom QR code studio & developer utilities.",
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
