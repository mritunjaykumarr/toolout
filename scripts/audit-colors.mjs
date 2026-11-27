import fs from "fs";
import path from "path";

const files = [];
function findFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (item.name !== "node_modules" && item.name !== ".next") {
        findFiles(full);
      }
    } else if (full.endsWith(".tsx") || full.endsWith(".ts")) {
      files.push(full);
    }
  }
}

findFiles("src/app/tools");
findFiles("src/components");

const patterns = [
  { type: "text-color", regex: /text-(white|black|slate-\d+|gray-\d+|zinc-\d+|neutral-\d+)(\/\d+)?/g, reason: "Hardcoded text color ignores light/dark theme contrast", replacement: "text-[var(--text)] or text-[var(--text-2)]" },
  { type: "bg-color", regex: /bg-(slate-\d+|gray-\d+|zinc-\d+|neutral-\d+|black)(\/\d+)?/g, reason: "Hardcoded dark surface/container color fails in light mode", replacement: "bg-[var(--surface)] or bg-[var(--surface-2)]" },
  { type: "border-color", regex: /border-(slate-\d+|gray-\d+|zinc-\d+|neutral-\d+)(\/\d+)?/g, reason: "Hardcoded dark border color invisible or harsh in light mode", replacement: "border-[var(--border-soft)]" },
  { type: "accent-tint", regex: /(bg|text|border)-(emerald|sky|blue|indigo|purple|amber|red|green)-\d+(\/\d+)?/g, reason: "Hardcoded color utilities with dark backgrounds cause low contrast in light mode", replacement: "var(--accent), var(--info), var(--success) tokens" },
  { type: "hex-style", regex: /#(?:[0-9a-fA-F]{3,8})/g, reason: "Raw hex color bypasses semantic design tokens", replacement: "var(--token)" }
];

const auditEntries = [];

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    // Skip comments or SVG path definitions with icons if strictly SVG
    if (line.trim().startsWith("//") || line.trim().startsWith("/*")) return;
    for (const pat of patterns) {
      let match;
      const re = new RegExp(pat.regex);
      while ((match = re.exec(line)) !== null) {
        // Skip SVG coordinates/paths
        if (pat.type === "hex-style" && (line.includes("d=") || line.includes("viewBox="))) continue;
        auditEntries.push({
          file: file.replace(/\\/g, "/"),
          line: idx + 1,
          offending: match[0],
          reason: pat.reason,
          replacement: pat.replacement,
          sample: line.trim().slice(0, 80)
        });
      }
    }
  });
}

console.log(`Total audited files: ${files.length}`);
console.log(`Total offending entries found: ${auditEntries.length}`);

// Group by file
const grouped = {};
for (const entry of auditEntries) {
  grouped[entry.file] = (grouped[entry.file] || 0) + 1;
}

const sortedFiles = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
console.log("\nTop 15 files with color issues:");
sortedFiles.slice(0, 15).forEach(([f, count]) => {
  console.log(`- ${f}: ${count} occurrences`);
});

// Write top audit sample to file for reporting
fs.writeFileSync("scripts/audit-results.json", JSON.stringify(auditEntries.slice(0, 200), null, 2));
