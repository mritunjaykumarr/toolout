"use client";

// HD Background Remover V2 — thin orchestrator. All state/logic lives in the
// useBgRemover controller; this file wires the controller to the panels and
// preserves the original dark chrome (breadcrumb, header, privacy badge, ad,
// how-it-works, related tools) verbatim.

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, Cpu, Wand2, Loader2 } from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { useBgRemover } from "@/hooks/hd-background-remover/useBgRemover";
import UploadPanel from "@/components/hd-background-remover/UploadPanel";
import PreviewStage from "@/components/hd-background-remover/PreviewStage";
import EditActionsBar from "@/components/hd-background-remover/EditActionsBar";
import EditToolbar from "@/components/hd-background-remover/EditToolbar";
import BackgroundPanel from "@/components/hd-background-remover/BackgroundPanel";
import OutputPanel from "@/components/hd-background-remover/OutputPanel";
import HowItWorks from "@/components/hd-background-remover/HowItWorks";
import RelatedTools from "@/components/hd-background-remover/RelatedTools";

export default function HdBackgroundRemoverPage() {
  const bg = useBgRemover();
  const bgPanelRef = useRef<HTMLDivElement | null>(null);
  const scrollToBackground = () =>
    bgPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="tool-screen background-remover-page">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link
          href="/"
          className="hover:text-white transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">HD Background Remover</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Cpu className="w-3.5 h-3.5 text-zinc-400" />
          <span>Runs 100% in your browser · No uploads</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          HD Background Remover
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
          Cut out the background from any photo in one click using an AI matting
          model that runs entirely on your device. Great for product shots,
          portraits, logos, and social media. Your image never leaves your
          browser.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT — controls */}
        <div className="lg:col-span-5 space-y-6">
          <UploadPanel
            fileName={bg.fileName}
            dragOver={bg.dragOver}
            setDragOver={bg.setDragOver}
            fileInputRef={bg.fileInputRef}
            onInputChange={bg.handleInputChange}
            onDrop={bg.handleDrop}
          />

          {bg.originalUrl && !bg.hasResult && (
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[11px] text-zinc-300">
                  2
                </span>
                Remove the background
              </h2>
              <button
                type="button"
                onClick={bg.removeBackground}
                disabled={bg.busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {bg.busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {bg.status === "loading" ? "Loading model…" : "Removing…"}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Remove background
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
        <div className="lg:col-span-7 space-y-6">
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

      <div className="mt-10">
        <AdSlot format="horizontal" />
      </div>

      <HowItWorks />
      <RelatedTools />
    </div>
  );
}
