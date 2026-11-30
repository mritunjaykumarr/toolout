"use client";

import { useRef } from "react";
import { Wand2, Loader2 } from "lucide-react";
import { ToolShell, StepHeader } from "@/components/tool-shell";
import { useBgRemover } from "@/hooks/hd-background-remover/useBgRemover";
import UploadPanel from "@/components/hd-background-remover/UploadPanel";
import PreviewStage from "@/components/hd-background-remover/PreviewStage";
import EditActionsBar from "@/components/hd-background-remover/EditActionsBar";
import EditToolbar from "@/components/hd-background-remover/EditToolbar";
import BackgroundPanel from "@/components/hd-background-remover/BackgroundPanel";
import OutputPanel from "@/components/hd-background-remover/OutputPanel";

export default function HdBackgroundRemoverPage() {
  const bg = useBgRemover();
  const bgPanelRef = useRef<HTMLDivElement | null>(null);
  const scrollToBackground = () =>
    bgPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: "HD Background Remover" },
      ]}
      eyebrow="PDF & FILES · LOCAL AI MATTING"
      title="HD Background Remover."
      italicTitleWord="Remover."
      description="Cut out the background from any photo in one click using an AI matting model that runs directly in your browser for product shots, portraits, and logos."
      icon={<Wand2 className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-sage)"
      processingMode="client"
      badges={[
        { label: "WebGPU & WASM Matting", variant: "success" },
        { label: "Zero Image Uploads", variant: "neutral" },
      ]}
      workspace={
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT — controls */}
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <UploadPanel
              fileName={bg.fileName}
              dragOver={bg.dragOver}
              setDragOver={bg.setDragOver}
              fileInputRef={bg.fileInputRef}
              onInputChange={bg.handleInputChange}
              onDrop={bg.handleDrop}
            />

            {bg.originalUrl && !bg.hasResult && (
              <div
                className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
                style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
              >
                <StepHeader
                  step={2}
                  title="Remove the background"
                  subtitle="Runs in browser"
                />
                <button
                  type="button"
                  onClick={bg.removeBackground}
                  disabled={bg.busy}
                  className="editorial-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {bg.busy ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>
                        {bg.status === "loading"
                          ? "Loading model…"
                          : "Removing…"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" aria-hidden="true" />
                      <span>Remove background</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {bg.hasResult && (
              <div ref={bgPanelRef}>
                <BackgroundPanel
                  bgSpec={bg.bgSpec}
                  customColor={bg.customColor}
                  setTransparent={bg.setTransparent}
                  setColor={bg.setColor}
                  setCustom={bg.setCustom}
                />
              </div>
            )}
          </div>

          {/* RIGHT — preview hero → editing → export */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <PreviewStage
              status={bg.status}
              progress={bg.progress}
              error={bg.error}
              busy={bg.busy}
              hasResult={bg.hasResult}
              originalUrl={bg.originalUrl}
              dims={bg.dims}
              setPreviewCanvas={bg.setPreviewCanvas}
              compareMode={bg.compareMode}
              setCompareMode={bg.setCompareMode}
              comparePos={bg.comparePos}
              setComparePos={bg.setComparePos}
              editorOpen={bg.edit.editorOpen}
              editTool={bg.edit.editTool}
              brushSize={bg.edit.brushSize}
              onStrokeBegin={bg.edit.strokeBegin}
              onStrokeMove={bg.edit.strokeMove}
              onStrokeEnd={bg.edit.strokeEnd}
              canUndo={bg.edit.canUndo}
              canRedo={bg.edit.canRedo}
              onUndo={bg.edit.undo}
              onRedo={bg.edit.redo}
              onResetEdits={bg.edit.resetEdits}
              onEdit={() => bg.edit.openEditor("erase")}
              onDownload={bg.download}
              onStartOver={bg.reset}
            />

            {bg.hasResult && bg.edit.editorOpen && (
              <EditToolbar
                editTool={bg.edit.editTool}
                setEditTool={bg.edit.setEditTool}
                brushSize={bg.edit.brushSize}
                setBrushSize={bg.edit.setBrushSize}
                canUndo={bg.edit.canUndo}
                canRedo={bg.edit.canRedo}
                onUndo={bg.edit.undo}
                onRedo={bg.edit.redo}
                onReset={bg.edit.resetEdits}
                onCancel={bg.edit.cancelEdits}
                onApply={bg.edit.applyEdits}
              />
            )}

            {bg.hasResult && !bg.edit.editorOpen && (
              <EditActionsBar
                onSelectErase={() => bg.edit.openEditor("erase")}
                onRestore={() => bg.edit.openEditor("restore")}
                onReplaceBackground={scrollToBackground}
              />
            )}

            {bg.hasResult && (
              <OutputPanel
                outputFormat={bg.outputFormat}
                setOutputFormat={bg.setOutputFormat}
                quality={bg.quality}
                setQuality={bg.setQuality}
                exportScale={bg.exportScale}
                setExportScale={bg.setExportScale}
                onDownload={bg.download}
                onCopy={bg.copy}
              />
            )}
          </div>
        </div>
      }
      whyUseTitle="AI Background Removal Without Server Uploads"
      whyUseIntro="Separate people, products, logos, and complex real-world scenes from busy backgrounds right inside your browser with zero queues, zero subscriptions, and no watermarks."
      whyUseFeatures={[
        {
          title: "How it works",
          description:
            "A general-purpose segmentation model (ISNet) runs right on your device to separate people, products, animals, and other subjects from the background — no server, no queue, no watermark.",
        },
        {
          title: "Best for",
          description:
            "Product photos, e-commerce listings, portraits and profile pictures, ID photos, logos, and busy real-world scenes — not just clean studio shots.",
        },
        {
          title: "Tips for sharp cutouts",
          description:
            "A higher-resolution photo gives crisper edges. Choose PNG or WebP to keep transparency, or pick a solid colour for a clean studio look.",
        },
      ]}
      idealWorkflowsTitle="Ideal Cutout Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "E-Commerce Product Shots",
          description:
            "Remove cluttered tabletop backgrounds and swap in clean white, studio grey, or custom brand colors with instant live recompositing.",
        },
        {
          title: "Portraits & ID Photos",
          description:
            "Isolate headshots cleanly before sizing them on passport grids or exam application portals, preserving fine hair edges.",
        },
        {
          title: "Non-Destructive Brush Refinement",
          description:
            "Fine-tune tricky spots with Erase and Restore brushes backed by 30-step undo/redo history while leaving your original image intact.",
        },
      ]}
      faqs={[
        {
          question: "Does my image get uploaded to an AI server?",
          answer:
            "No. Your image stays 100% on your device. On the first run, your browser downloads the ISNet ONNX model weights from Hugging Face CDN and caches them locally; all segmentation runs in your browser via WebGPU or WASM.",
        },
        {
          question: "Which export format preserves transparent backgrounds?",
          answer:
            "Choose PNG for lossless transparency or WebP for smaller transparent files. JPG does not support transparency and automatically fills the background with your selected color.",
        },
        {
          question: "Can I touch up missed edges after removing the background?",
          answer:
            "Yes. Click Edit or Select & Erase to paint with the Erase or Restore brush at adjustable sizes, complete with Slider and Side-by-Side comparison views.",
        },
      ]}
      relatedToolIds={[
        "image-resizer",
        "passport-photo-maker",
        "exam-photo-resizer",
      ]}
    />
  );
}
