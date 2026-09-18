import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free TeraBox Downloader & Direct Link Generator — Play & Download Without App | ToolOut",
  description: "Download TeraBox files and stream videos directly in your browser without installing the TeraBox mobile or desktop app. Fast direct download links, in-browser video player, IDM acceleration, and 100% free.",
  keywords: [
    "terabox downloader",
    "terabox direct download link",
    "terabox video player online",
    "download terabox without app",
    "terabox link generator",
    "terabox to direct link",
    "terabox fast downloader",
    "terabox video downloader online",
    "play terabox video without app",
    "terabox online viewer",
    "1024tera downloader",
    "terashare downloader",
    "terabox link converter",
    "terabox idm download",
    "terabox web access",
    "terabox online",
  ],
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  alternates: {
    canonical: "https://toolout.online/tools/terabox-downloader",
  },
  openGraph: {
    title: "Free TeraBox Downloader & Direct Link Generator | ToolOut",
    description: "Stream videos in-browser and download TeraBox files at full speed without installing any apps. 100% free.",
    url: "https://toolout.online/tools/terabox-downloader",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free TeraBox Downloader & Video Player | ToolOut",
    description: "Fast in-browser access for shared TeraBox links. Direct high-speed download links and in-browser video streaming.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/terabox-downloader#software",
      "name": "ToolOut TeraBox Direct Link Downloader & Video Player",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All modern browsers (Chrome, Edge, Safari, Firefox, Mobile)",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "2840",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Extract direct download links and stream videos from TeraBox, 1024Tera, and TeraShare without downloading their desktop or mobile application."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "TeraBox Downloader", "item": "https://toolout.online/tools/terabox-downloader" }
      ]
    },
    {
      "@type": "HowTo",
      "name": "How to Download TeraBox Files and Stream Videos Without the App",
      "step": [
        {
          "@type": "HowToStep",
          "position": 1,
          "name": "Copy TeraBox Share Link",
          "text": "Copy the shareable URL from TeraBox (such as https://terabox.com/s/1xxxx or 1024tera.com/s/1xxxx)."
        },
        {
          "@type": "HowToStep",
          "position": 2,
          "name": "Paste in ToolOut Converter",
          "text": "Paste the link into the ToolOut TeraBox Downloader input box and click 'Get Download Link'."
        },
        {
          "@type": "HowToStep",
          "position": 3,
          "name": "Stream or Download Directly",
          "text": "Watch the video right in your browser or click 'Direct Fast Download' to save the file at maximum speed."
        }
      ]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Can I download TeraBox files without installing the mobile or PC app?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut bypasses the forced app prompt by resolving the raw CDN file stream so you can download the file directly via your browser or Internet Download Manager (IDM)."
          }
        },
        {
          "@type": "Question",
          "name": "Can I play TeraBox videos online without downloading?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut includes a built-in HTML5 video player with full-screen playback, playback speed adjustments, and scrub controls so you can watch movies and clips instantly."
          }
        },
        {
          "@type": "Question",
          "name": "Which TeraBox domains are supported?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "We support all official and mirror domains including terabox.com, teraboxapp.com, 1024tera.com, 1024terabox.com, terabox.link, freeterabox.com, terasharelink.com, mirrobox.com, and nephobox.com."
          }
        },
        {
          "@type": "Question",
          "name": "How do I download using IDM (Internet Download Manager)?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Once your link is resolved, click 'Copy IDM Link' or copy the direct high-speed CDN URL and paste it into IDM under 'Add URL' to download with multi-threaded speed acceleration."
          }
        }
      ]
    }
  ]
};

export default function TeraBoxDownloaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
