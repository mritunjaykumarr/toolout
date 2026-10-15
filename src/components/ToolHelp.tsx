import Link from "next/link";

const HELP = {
  "image-resizer": {
    title: "Resize a photo without guessing the result",
    steps: ["Choose a JPG, PNG, WebP, GIF or SVG file up to 20 MB. Images must fit within 8192 pixels per side and 24 megapixels total.", "Keep the aspect ratio locked, then enter a width or choose a scale. Choose WebP or JPEG for adjustable quality; PNG preserves transparency but ignores the quality slider.", "Compare the preview and output size. Download only when the result is ready. A smaller image is not guaranteed for every source."],
    example: "A 2400 × 1600 photo scaled to 50% becomes 1200 × 800 pixels. This changes dimensions, not file size by a fixed percentage. Try quality 80, inspect the result, then lower it if needed.",
    limits: "Processing happens in your browser. GIF animation and SVG vector data are not preserved in the raster output. JPEG fills transparent areas with white. Very large images can still exceed your device's available memory. This tool does not promise an exact KB target.",
    links: [{ href: "/tools/exam-photo-resizer", label: "Prepare a photo for an application size limit" }, { href: "/tools/pdf-suite?tab=images-to-pdf", label: "Combine images into a PDF" }],
  },
  "word-counter": {
    title: "Check a draft's length and speaking time",
    steps: ["Paste your draft or load a plain-text file. Word and character counts update as you edit.", "Use the character totals to check a length limit. Whitespace separates words; punctuation-only tokens are excluded. Languages without spaces need a language-specific counter.", "Review repeated terms, then copy or download your revised text. Keyword frequency excludes common English stop words; it is not an SEO ranking score."],
    example: "Hello world! has 2 words, 12 characters including spaces and 11 without spaces. Reading time uses 200 words per minute and speaking time uses 130, rounded up to whole minutes. A 400-word draft therefore shows 2 minutes of reading and 4 minutes of speaking.",
    limits: "Text is processed in the browser. Reading and speaking times are estimates, not measurements of a particular person. Sentence splitting is approximate around abbreviations; each non-empty line counts as a paragraph. JavaScript character counts can count an emoji as more than one unit.",
    links: [{ href: "/tools/case-converter", label: "Convert capitalization for headings" }, { href: "/tools/diff-checker", label: "Compare the original and revised draft" }],
  },
  "json-formatter": {
    title: "Fix JSON syntax before formatting or exporting",
    steps: ["Paste JSON or choose a JSON file. The initial example is demonstration data, not ToolOut usage statistics.", "If validation fails, inspect the reported parse error. Use double quotes around keys and strings, remove trailing commas, and close each bracket.", "Choose indentation, key sorting or minification. Copy or download only a valid result. Switch to tree view to inspect nested objects and arrays."],
    example: 'Invalid: {"name":"Asha",}. Valid: {"name":"Asha"}. Removing the trailing comma fixes this example. Minification removes whitespace outside strings; it does not compress a file into ZIP or gzip.',
    limits: "Formatting runs locally using JavaScript JSON.parse and JSON.stringify. Numbers beyond JavaScript's safe integer range can lose precision: keep identifiers as quoted strings. Duplicate object keys are not retained. This checks JSON syntax, not compliance with a JSON Schema. Prefer sanitized samples over credentials or personal data.",
    links: [{ href: "/tools/json-to-ts", label: "Generate TypeScript types from a JSON example" }, { href: "/tools/diff-checker", label: "Compare two formatted JSON documents" }],
  },
};

export default function ToolHelp({ tool }: { tool: keyof typeof HELP }) {
  const help = HELP[tool];
  return <section className="safe-container py-10" aria-label="Instructions and limitations">
    <h2 className="text-2xl font-semibold">{help.title}</h2>
    <ol className="mt-5 list-decimal space-y-3 pl-6">{help.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <h3 className="mt-6 text-lg font-semibold">Try this example</h3><p className="mt-2">{help.example}</p>
    <h3 className="mt-6 text-lg font-semibold">Privacy and limitations</h3><p className="mt-2">{help.limits}</p>
    <h3 className="mt-6 text-lg font-semibold">Continue your task</h3>
    <ul className="mt-2 space-y-2">{help.links.map(link => <li key={link.href}><Link className="underline" href={link.href}>{link.label}</Link></li>)}</ul>
  </section>;
}
