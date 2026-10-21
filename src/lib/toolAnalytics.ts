type ToolEvent = "tool_opened" | "file_upload_started" | "tool_processing_started" | "tool_processing_completed" | "tool_processing_failed" | "output_downloaded";
type MeasuredTool = "image-resizer" | "word-counter" | "json-formatter" | "ai-humanizer";
type AnalyticsWindow = Window & { dataLayer?: Array<Record<string, string>> };

// No input text, filenames, URLs, errors, user IDs or file contents enter analytics.
// GTM owns delivery/consent configuration. This adds no provider or storage.
export function trackToolEvent(event: ToolEvent, tool: MeasuredTool) {
  if (typeof window === "undefined") return;
  try {
    const target = window as AnalyticsWindow;
    target.dataLayer ??= [];
    target.dataLayer.push({ event, tool_id: tool });
  } catch { /* Measurement must never prevent tool usage. */ }
}
