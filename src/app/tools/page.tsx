import { pageMetadata } from "@/lib/seo";
import ToolsDirectoryClient from "@/components/ToolsDirectoryClient";

export const metadata = pageMetadata(
  "/tools",
  "Browse Free Online Tools by Task | ToolOut",
  "Find tools for PDFs, images, resumes, text, code, quizzes and everyday work. Browse by task and open the workspace you need."
);

export default function ToolsDirectory() {
  return <ToolsDirectoryClient />;
}
