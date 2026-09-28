// Thin seam over the matting service. Keeping the model call behind a hook
// isolates the import and leaves a clean place to move inference to a Web
// Worker later without touching the controller.

import { useCallback } from "react";
import { matte } from "@/services/hd-background-remover/matting";
import type { MattingResult } from "@/utils/hd-background-remover/types";

export function useMattingEngine() {
  const run = useCallback(
    (
      url: string,
      onProgress: (percent: number) => void,
      onPhase: (phase: "loading" | "processing") => void,
    ): Promise<MattingResult> => matte(url, onProgress, onPhase),
    [],
  );

  return { run };
}
