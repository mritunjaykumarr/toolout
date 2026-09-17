"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, Upload, PenTool, Type, Square, Eraser,
  Download, RefreshCw, ChevronLeft, ChevronRight,
  CheckCircle2, AlertCircle, Eye, Stamp, Sparkles, Check,
  Undo2, Trash2, Highlighter, Circle, ArrowRight, Minus,
  Plus, Calendar, ShieldCheck, Image as ImageIcon,
  CheckSquare, X, Lock, RotateCw, ZoomIn, ZoomOut,
  FileText, HelpCircle, Zap, MoreHorizontal
} from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";
import {
  renderPdfPageToCanvas,
  saveEditedPdf,
  type ExtractedPdfText,
  type TextAnnotation,
  type RedactionBox
} from "@/lib/pdfEditorCore";
import { PDF_FONT_LIBRARY, getPdfFontById } from "@/lib/pdfFontLibrary";
import { loadPdfFontById } from "@/lib/pdfFontLoader";
import { detectClosestFont } from "@/lib/pdfFontMatcher";
import FontPicker from "@/components/pdf-editor/FontPicker";

export interface EditedPdfItem {
  id: string;
  page: number;
  originalText: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  textColor: string;
  bgColor: string;
  isBold?: boolean;
  isItalic?: boolean;
  isDeleted?: boolean;
  isNew?: boolean;
}

type EditorTool =
  | "text"
  | "highlight"
  | "sign"
  | "forms"
  | "whiteout"
  | "redact"
  | "shapes"
  | "image"
  | "pen";

type ShapeType = "rectangle" | "circle" | "line" | "arrow";
type SymbolType = "check" | "cross" | "radio" | "date" | "approved" | "confidential" | "draft";

const FONT_FAMILIES = PDF_FONT_LIBRARY;

const COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Dark Grey", value: "#333333" },
  { name: "Red", value: "#dc2626" },
  { name: "Blue", value: "#2563eb" },
  { name: "Green", value: "#16a34a" },
  { name: "Purple", value: "#9333ea" },
  { name: "White", value: "#ffffff" }
];

const HIGHLIGHT_COLORS = [
  { name: "Yellow", value: "rgba(250, 204, 21, 0.4)" },
  { name: "Green", value: "rgba(74, 222, 128, 0.4)" },
  { name: "Cyan", value: "rgba(34, 211, 238, 0.4)" },
  { name: "Pink", value: "rgba(244, 114, 182, 0.4)" }
];

const TOOL_GROUPS: {
  id: string;
  name: string;
  tools: { id: EditorTool; label: string; icon: any }[];
}[] = [
  {
    id: "annotate",
    name: "Annotate & Edit",
    tools: [
      { id: "text", label: "Direct Text Edit", icon: Type },
      { id: "highlight", label: "Highlighter", icon: Highlighter },
    ],
  },
  {
    id: "security",
    name: "Security & Forms",
    tools: [
      { id: "sign", label: "Digital Signature", icon: PenTool },
      { id: "forms", label: "Check & Symbols", icon: CheckSquare },
      { id: "whiteout", label: "Whiteout", icon: Square },
      { id: "redact", label: "Blackout Redact", icon: ShieldCheck },
    ],
  },
  {
    id: "draw",
    name: "Drawing & Media",
    tools: [
      { id: "shapes", label: "Geometric Shapes", icon: Circle },
      { id: "image", label: "Stamp Image", icon: ImageIcon },
      { id: "pen", label: "Freehand Pen", icon: Stamp },
    ],
  },
];

export default function PdfEditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Active Ribbon Tool
  const [activeTool, setActiveTool] = useState<EditorTool>("text");

  // Tool Specific Options
  // 1. Text Tool Options
  const [textInput, setTextInput] = useState("Client Signature / Name");
  const [fontFamily, setFontFamily] = useState("inter");
  const [signFont, setSignFont] = useState("caveat");
  const [fontSize, setFontSize] = useState(18);
  const [isBold, setIsBold] = useState(true);
  const [isItalic, setIsItalic] = useState(false);
  const [textColor, setTextColor] = useState("#000000");

  // 2. Pen & Freehand Options
  const [penColor, setPenColor] = useState("#2563eb");
  const [strokeWidth, setStrokeWidth] = useState(3);

  // 3. Highlight Options
  const [highlightColor, setHighlightColor] = useState(HIGHLIGHT_COLORS[0].value);
  const [highlightWidth, setHighlightWidth] = useState(20);

  // 4. Shape Options
  const [activeShape, setActiveShape] = useState<ShapeType>("rectangle");
  const [shapeColor, setShapeColor] = useState("#dc2626");
  const [shapeWidth, setShapeWidth] = useState(3);
  const [fillShape, setFillShape] = useState(false);

  // 5. Forms / Symbols Options
  const [activeSymbol, setActiveSymbol] = useState<SymbolType>("check");

  // 6. Sign Modal & Active Signature State
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [signMode, setSignMode] = useState<"draw" | "type" | "upload">("draw");
  const [typedSignName, setTypedSignName] = useState("Mritunjay Kumar");
  const [savedSignatureUrl, setSavedSignatureUrl] = useState<string | null>(null);

  // 7. Image Stamp State
  const [stampedImageUrl, setStampedImageUrl] = useState<string | null>(null);
  const [stampImageObj, setStampImageObj] = useState<HTMLImageElement | null>(null);

  // Overlays stored per page: pageNumber (1-indexed) -> dataURL
  const pageOverlaysRef = useRef<Map<number, string>>(new Map());
  // Undo history per page: pageNumber (1-indexed) -> array of dataURL snapshots
  const historyStackRef = useRef<Map<number, string[]>>(new Map());

  // Direct In-Place PDF Text Editing State
  const [extractedTexts, setExtractedTexts] = useState<ExtractedPdfText[]>([]);
  const [activeEditingItem, setActiveEditingItem] = useState<EditedPdfItem | null>(null);
  const [showTextOutlines, setShowTextOutlines] = useState(false);
  const editedTextsMapRef = useRef<Map<number, Map<string, EditedPdfItem>>>(new Map());

  // Canvas DOM refs
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const signPadRef = useRef<HTMLCanvasElement>(null);
  const scrollViewportRef = useRef<HTMLDivElement>(null);

  // Interaction tracking refs
  const isInteractingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragSnapshotRef = useRef<ImageData | null>(null);
  const isSigningPadDrawingRef = useRef(false);

  // Helper to safely switch active tools and auto-commit any pending text edits
  const handleSelectTool = (toolId: EditorTool) => {
    if (activeEditingItem) {
      commitTextEdit(activeEditingItem);
    }
    setActiveTool(toolId);
    if (toolId === "sign" && !savedSignatureUrl) {
      setIsSignModalOpen(true);
    }
  };

  // Helper to draw a text edit onto a 2D canvas context
  const applySingleTextEditToContext = (
    ctx: CanvasRenderingContext2D,
    edit: EditedPdfItem
  ) => {
    // 1. Configure font first to measure text accurately
    const selectedFont = getPdfFontById(edit.fontFamily).css;
    const fontStyle = `${edit.isItalic ? "italic " : ""}${edit.isBold ? "bold " : ""}${edit.fontSize}px ${selectedFont}`;
    ctx.font = fontStyle;

    // 2. Clean cover box over original text and any expanded replacement text
    const measuredWidth = edit.text ? ctx.measureText(edit.text).width : 0;
    const coverWidth = Math.max(edit.width, measuredWidth) + 6;
    const coverHeight = Math.max(edit.height, edit.fontSize * 1.2) + 4;

    ctx.fillStyle = edit.bgColor || "#ffffff";
    ctx.fillRect(
      Math.max(0, edit.x - 2),
      Math.max(0, edit.y - 2),
      coverWidth,
      coverHeight
    );

    // 3. Render new text if not deleted
    if (!edit.isDeleted && edit.text) {
      ctx.font = fontStyle;
      ctx.fillStyle = edit.textColor || "#000000";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(edit.text, edit.x, edit.y + edit.fontSize * 0.82);
    }
  };

  // Commit text edit: cover original text, draw replacement, and clear active box
  const commitTextEdit = (editItem: EditedPdfItem) => {
    loadPdfFontById(editItem.fontFamily);
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    applySingleTextEditToContext(ctx, editItem);

    // Update width based on text length for future clicks/re-edits
    const selectedFont = getPdfFontById(editItem.fontFamily).css;
    ctx.font = `${editItem.isItalic ? "italic " : ""}${editItem.isBold ? "bold " : ""}${editItem.fontSize}px ${selectedFont}`;
    const measuredWidth = editItem.text ? ctx.measureText(editItem.text).width : editItem.width;
    const updatedItem: EditedPdfItem = {
      ...editItem,
      width: Math.max(editItem.width, measuredWidth),
    };

    // Store in page edits map
    const pageEdits =
      editedTextsMapRef.current.get(updatedItem.page) ||
      new Map<string, EditedPdfItem>();
    pageEdits.set(updatedItem.id, updatedItem);
    editedTextsMapRef.current.set(updatedItem.page, pageEdits);

    saveCurrentOverlayState();
    setActiveEditingItem(null);
  };

  // Revert an edited text back to original
  const revertTextEdit = (id: string, pageNum: number) => {
    const pageEdits = editedTextsMapRef.current.get(pageNum);
    if (pageEdits) {
      pageEdits.delete(id);
    }
    const overlay = overlayCanvasRef.current;
    if (overlay) {
      const ctx = overlay.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, overlay.width, overlay.height);
        if (pageEdits) {
          pageEdits.forEach((edit) => {
            applySingleTextEditToContext(ctx, edit);
          });
        }
        saveCurrentOverlayState();
      }
    }
    setActiveEditingItem(null);
  };

  // Load and render current page
  const renderCurrentPage = async (pageToRender: number) => {
    if (!file || !pdfCanvasRef.current || !overlayCanvasRef.current) return;
    setLoading(true);
    setError(null);

    try {
      // Calculate responsive auto-fit scale to guarantee zero horizontal overflow on mobile
      let targetBaseScale = 1.35;
      if (typeof window !== "undefined") {
        if (window.innerWidth < 640) {
          const availableWidth = Math.max(280, window.innerWidth - 24);
          targetBaseScale = Math.min(1.15, availableWidth / 612);
        } else if (window.innerWidth < 1024) {
          const availableWidth = Math.max(500, window.innerWidth - 48);
          targetBaseScale = Math.min(1.35, availableWidth / 612);
        }
      }
      const baseScale = targetBaseScale * zoomScale;
      const { width, height, totalPages: pages, textItems } = await renderPdfPageToCanvas(
        file,
        pageToRender,
        pdfCanvasRef.current,
        baseScale
      );

      setTotalPages(pages);
      setExtractedTexts(textItems);

      // Sync overlay canvas dimensions
      const overlay = overlayCanvasRef.current;
      overlay.width = width;
      overlay.height = height;

      const overlayCtx = overlay.getContext("2d");
      if (overlayCtx) {
        overlayCtx.clearRect(0, 0, width, height);

        // Restore previously drawn annotations for this page if any exist
        const savedDataUrl = pageOverlaysRef.current.get(pageToRender);
        if (savedDataUrl) {
          const img = new Image();
          img.onload = () => {
            overlayCtx.drawImage(img, 0, 0);
          };
          img.src = savedDataUrl;
        } else {
          // If no raster snapshot, redraw stored text edits
          const pageEdits = editedTextsMapRef.current.get(pageToRender);
          if (pageEdits) {
            pageEdits.forEach((edit) => {
              applySingleTextEditToContext(overlayCtx, edit);
            });
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to render PDF page. Please ensure file is a valid PDF.");
    } finally {
      setLoading(false);
    }
  };

  // Re-render when page or zoom changes
  useEffect(() => {
    if (file) {
      renderCurrentPage(currentPage);
    }
  }, [file, currentPage, zoomScale]);

  // Dynamic auto-fit re-render on window resize / orientation change
  useEffect(() => {
    if (!file) return;
    let resizeTimer: any;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderCurrentPage(currentPage);
      }, 150);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, [file, currentPage, zoomScale]);

  // Save overlay state and push to history
  const saveCurrentOverlayState = () => {
    if (!overlayCanvasRef.current) return;
    const dataUrl = overlayCanvasRef.current.toDataURL("image/png");
    pageOverlaysRef.current.set(currentPage, dataUrl);

    // Push to undo history stack
    const history = historyStackRef.current.get(currentPage) || [];
    history.push(dataUrl);
    // Keep max 20 undo states per page
    if (history.length > 20) history.shift();
    historyStackRef.current.set(currentPage, history);
  };

  // Undo action for current page
  const handleUndo = () => {
    const history = historyStackRef.current.get(currentPage) || [];
    if (history.length === 0) return;

    // Pop the current state
    history.pop();
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (history.length > 0) {
      const prevState = history[history.length - 1];
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        pageOverlaysRef.current.set(currentPage, prevState);
      };
      img.src = prevState;
    } else {
      pageOverlaysRef.current.delete(currentPage);
    }
  };

  // Clear current page
  const handleClearPage = () => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    pageOverlaysRef.current.delete(currentPage);
    historyStackRef.current.delete(currentPage);
    editedTextsMapRef.current.delete(currentPage);
    setActiveEditingItem(null);
  };

  // File selection handler
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setCurrentPage(1);
    pageOverlaysRef.current.clear();
    historyStackRef.current.clear();
    editedTextsMapRef.current.clear();
    setExtractedTexts([]);
    setActiveEditingItem(null);
    setError(null);
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  };

  // Scroll to top of viewport on page change
  useEffect(() => {
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

  // Global Drag-and-drop handlers for PDF files
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      const isPdf =
        droppedFile.type === "application/pdf" ||
        droppedFile.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        handleFileSelect(droppedFile);
      } else {
        setError("Please drop a valid PDF document (.pdf).");
      }
    }
  };

  // Prevent browser from opening dropped PDF in a new tab if dropped outside specific zone
  useEffect(() => {
    const preventWindowDrop = (e: DragEvent) => {
      e.preventDefault();
    };
    window.addEventListener("dragover", preventWindowDrop);
    window.addEventListener("drop", preventWindowDrop);
    return () => {
      window.removeEventListener("dragover", preventWindowDrop);
      window.removeEventListener("drop", preventWindowDrop);
    };
  }, []);

  // Canvas Drawing & Mouse Events
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!overlayCanvasRef.current) return { x: 0, y: 0 };
    const rect = overlayCanvasRef.current.getBoundingClientRect();
    const scaleX = overlayCanvasRef.current.width / rect.width;
    const scaleY = overlayCanvasRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    isInteractingRef.current = true;
    dragStartRef.current = coords;

    if (activeTool === "pen") {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.strokeStyle = penColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    } else if (activeTool === "highlight") {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = highlightWidth;
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
    } else if (activeTool === "text") {
      if (activeEditingItem) {
        commitTextEdit(activeEditingItem);
        return;
      }
      setActiveEditingItem({
        id: `new-txt-${currentPage}-${Date.now()}`,
        page: currentPage,
        originalText: "",
        text: "New Text Here",
        x: Math.round(coords.x),
        y: Math.round(coords.y - 12),
        width: 140,
        height: 24,
        fontSize: 18,
        fontFamily: fontFamily || "inter",
        textColor: "#000000",
        bgColor: "#ffffff",
        isNew: true,
      });
      loadPdfFontById(fontFamily || "inter");
      isInteractingRef.current = false;
      return;
    } else if (activeTool === "sign") {
      if (savedSignatureUrl) {
        const signImg = new Image();
        signImg.onload = () => {
          ctx.drawImage(signImg, coords.x - 75, coords.y - 35, 150, 70);
          saveCurrentOverlayState();
        };
        signImg.src = savedSignatureUrl;
      } else {
        setIsSignModalOpen(true);
      }
      isInteractingRef.current = false;
    } else if (activeTool === "forms") {
      renderSymbol(ctx, activeSymbol, coords.x, coords.y);
      saveCurrentOverlayState();
      isInteractingRef.current = false;
    } else if (activeTool === "image") {
      if (stampImageObj) {
        ctx.drawImage(stampImageObj, coords.x - 75, coords.y - 50, 150, 100);
        saveCurrentOverlayState();
      }
      isInteractingRef.current = false;
    } else {
      // Shapes, Whiteout, Redact: save baseline snapshot for live dragging
      dragSnapshotRef.current = ctx.getImageData(0, 0, overlay.width, overlay.height);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isInteractingRef.current) return;
    const coords = getCanvasCoords(e);
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    if (activeTool === "pen" || activeTool === "highlight") {
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else if (dragSnapshotRef.current && dragStartRef.current) {
      // Restore clean baseline snapshot
      ctx.putImageData(dragSnapshotRef.current, 0, 0);
      const start = dragStartRef.current;
      const w = coords.x - start.x;
      const h = coords.y - start.y;

      if (activeTool === "whiteout") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(start.x, start.y, w, h);
      } else if (activeTool === "redact") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(start.x, start.y, w, h);
      } else if (activeTool === "shapes") {
        ctx.strokeStyle = shapeColor;
        ctx.fillStyle = shapeColor;
        ctx.lineWidth = shapeWidth;

        if (activeShape === "rectangle") {
          if (fillShape) ctx.fillRect(start.x, start.y, w, h);
          else ctx.strokeRect(start.x, start.y, w, h);
        } else if (activeShape === "circle") {
          ctx.beginPath();
          const radiusX = Math.abs(w / 2);
          const radiusY = Math.abs(h / 2);
          const centerX = start.x + w / 2;
          const centerY = start.y + h / 2;
          ctx.ellipse(centerX, centerY, Math.max(1, radiusX), Math.max(1, radiusY), 0, 0, 2 * Math.PI);
          if (fillShape) ctx.fill();
          else ctx.stroke();
        } else if (activeShape === "line") {
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(coords.x, coords.y);
          ctx.stroke();
        } else if (activeShape === "arrow") {
          drawArrow(ctx, start.x, start.y, coords.x, coords.y, 16, shapeColor, shapeWidth);
        }
      }
    }
  };

  const handleMouseUp = () => {
    if (!isInteractingRef.current) return;
    isInteractingRef.current = false;
    dragStartRef.current = null;
    dragSnapshotRef.current = null;
    saveCurrentOverlayState();
  };

  // Helper: Draw Arrow
  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    headLength = 16,
    color = "#ffffff",
    lineWidth = 3
  ) => {
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
      toX - headLength * Math.cos(angle - Math.PI / 6),
      toY - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      toX - headLength * Math.cos(angle + Math.PI / 6),
      toY - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Helper: Render Symbols / Forms
  const renderSymbol = (
    ctx: CanvasRenderingContext2D,
    symbol: SymbolType,
    x: number,
    y: number
  ) => {
    ctx.save();
    if (symbol === "check") {
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.fillStyle = "#16a34a";
      ctx.fillText("✓", x - 10, y + 10);
    } else if (symbol === "cross") {
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.fillStyle = "#dc2626";
      ctx.fillText("✗", x - 10, y + 10);
    } else if (symbol === "radio") {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#000000";
      ctx.fill();
    } else if (symbol === "date") {
      const today = new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
      ctx.font = "bold 14px monospace";
      ctx.fillStyle = "#000000";
      ctx.fillText(today, x, y);
    } else if (symbol === "approved" || symbol === "confidential" || symbol === "draft") {
      const text = symbol.toUpperCase();
      const color = symbol === "approved" ? "#16a34a" : symbol === "confidential" ? "#dc2626" : "#2563eb";
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const textWidth = ctx.measureText(text).width;
      ctx.strokeRect(x - 6, y - 18, textWidth + 12, 26);
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  };

  // Signature Pad Handlers
  const handleSignPadMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = signPadRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    isSigningPadDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
  };

  const handleSignPadMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isSigningPadDrawingRef.current) return;
    const canvas = signPadRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handleSignPadMouseUp = () => {
    isSigningPadDrawingRef.current = false;
  };

  const clearSignPad = () => {
    const canvas = signPadRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    if (signMode === "draw") {
      const canvas = signPadRef.current;
      if (!canvas) return;
      const dataUrl = canvas.toDataURL("image/png");
      setSavedSignatureUrl(dataUrl);
    } else if (signMode === "type") {
      // Render typed cursive name to canvas using chosen script font
      const canvas = document.createElement("canvas");
      canvas.width = 380;
      canvas.height = 130;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const fontCss = getPdfFontById(signFont).css;
        ctx.font = `42px ${fontCss}`;
        ctx.fillStyle = "#000000";
        ctx.fillText(typedSignName || "Signature", 20, 75);
        setSavedSignatureUrl(canvas.toDataURL("image/png"));
      }
    }
    setIsSignModalOpen(false);
    handleSelectTool("sign");
  };

  // Image Upload Stamp handler
  const handleImageStampUpload = (imgFile: File) => {
    const url = URL.createObjectURL(imgFile);
    const img = new Image();
    img.onload = () => {
      setStampImageObj(img);
      setStampedImageUrl(url);
      handleSelectTool("image");
    };
    img.src = url;
  };

  // Export Final Edited PDF
  const handleSaveAndDownload = async () => {
    if (!file) return;
    setSaving(true);
    setError(null);

    try {
      const { url } = await saveEditedPdf(file, pageOverlaysRef.current, [], []);
      const link = document.createElement("a");
      link.href = url;
      link.download = `edited_${file.name}`;
      link.click();

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setError(err.message || "Failed to export PDF.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pdf-editor-page min-h-screen bg-black text-white selection:bg-white/20 selection:text-white flex flex-col w-full max-w-full overflow-x-clip">
      
      {/* Top Header / Breadcrumbs Bar */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#070707] py-2.5 sm:py-3 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            className="hover:text-white text-zinc-400 text-xs flex items-center gap-1.5 transition-colors p-1.5 -ml-1 rounded-lg hover:bg-white/5 active:scale-95 shrink-0"
            aria-label="Back to All Tools"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to All Tools</span>
          </Link>
          <span className="text-zinc-600 hidden sm:inline">/</span>
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight truncate">
              PDF Studio
            </h1>
            <span className="text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 font-mono shrink-0">
              Pro Studio
            </span>
          </div>
        </div>

        {/* Action Header */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {file && (
            <>
              {/* Document Filename Badge */}
              <div
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-zinc-300 max-w-[180px]"
                title={file.name}
              >
                <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="truncate font-mono text-[11px]">{file.name}</span>
              </div>

              {/* Number of edits counter */}
              <div className="flex items-center gap-1 text-[11px] sm:text-xs text-zinc-400 font-mono bg-[#111111] px-2 sm:px-3 py-1.5 rounded-xl border border-white/10">
                <span className="text-sky-300 font-bold">{pageOverlaysRef.current.size}</span>
                <span className="hidden xs:inline">edits</span>
              </div>

              {/* Change PDF Button */}
              <label
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-sky-500/25 hover:border-sky-400/60 text-sky-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                title="Upload a different PDF file to edit"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden xs:inline">Change PDF</span>
                <span className="xs:hidden">Change</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>

              {/* Desktop Download Button - Mobile primary CTA is in thumb-reachable bottom bar */}
              <button
                onClick={handleSaveAndDownload}
                disabled={saving || !file}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 text-slate-950 text-xs font-bold shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>Download PDF</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* INTERACTIVE FLOATING HUD TOOLBAR                                          */}
      {/* ========================================================================= */}
      {file && (
        <div className="sticky top-[4.5rem] z-40 w-full max-w-5xl mx-auto px-2 sm:px-6 my-2.5 sm:my-3.5 transition-all">
          <div className="relative rounded-2xl bg-[#071224]/90 backdrop-blur-xl border border-sky-500/25 shadow-[0_12px_40px_-4px_rgba(0,0,0,0.7),0_0_20px_rgba(56,189,248,0.15)]">
            
            {/* Decorative Background Container with Edge Clipping */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              {/* Subtle Futuristic Grid Background Texture */}
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#38bdf815_1px,transparent_1px),linear-gradient(to_bottom,#38bdf815_1px,transparent_1px)] bg-[size:16px_16px]" />
              {/* Top Hairline Cyan Glow Gradient */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
            </div>

            {/* Mobile Ribbon Toolbar (< sm): 4 Core Tools + More (•••) + Pinned Undo/Clear */}
            <div className="sm:hidden relative px-2 py-1.5 flex items-center justify-between gap-1 w-full">
              {/* 4 Core Tools + More Button */}
              <div className="flex items-center gap-1">
                {[
                  { id: "text", label: "Text", icon: Type },
                  { id: "sign", label: "Sign", icon: PenTool },
                  { id: "highlight", label: "Highlight", icon: Highlighter },
                  { id: "redact", label: "Redact", icon: ShieldCheck },
                ].map((tool) => {
                  const Icon = tool.icon;
                  const isActive = activeTool === tool.id;
                  return (
                    <div key={tool.id} className="relative group">
                      <button
                        onClick={() => handleSelectTool(tool.id as EditorTool)}
                        className={`min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer ${
                          isActive
                            ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold shadow-[0_0_14px_rgba(56,189,248,0.65)] ring-1 ring-sky-300/60 scale-105"
                            : "text-slate-300 bg-slate-900/60 border border-white/5 hover:text-sky-200 active:bg-sky-500/15"
                        }`}
                        aria-label={tool.label}
                        title={tool.label}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </button>
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 transform translate-y-1 group-hover:translate-y-0 z-[70] whitespace-nowrap px-2 py-0.5 rounded-md bg-[#071224]/98 border border-sky-400/60 text-sky-200 text-[10px] font-mono shadow-xl backdrop-blur-xl flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-cyan-400 shadow-[0_0_4px_#22d3ee]" />
                        <span>{tool.label}</span>
                      </div>
                    </div>
                  );
                })}

                {/* More Tools Drawer Button (•••) */}
                <button
                  onClick={() => setIsMobileMoreOpen(!isMobileMoreOpen)}
                  className={`min-w-[42px] min-h-[42px] relative inline-flex items-center justify-center p-2 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer ${
                    ["shapes", "image", "pen", "forms", "whiteout"].includes(activeTool)
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold shadow-[0_0_14px_rgba(56,189,248,0.65)] ring-1 ring-sky-300/60"
                      : "text-slate-300 bg-slate-900/60 border border-white/5 hover:text-sky-200 active:bg-sky-500/15"
                  }`}
                  aria-label="More drawing, shapes, and media tools"
                  title="More Tools"
                >
                  <MoreHorizontal className="w-[18px] h-[18px]" />
                  {["shapes", "image", "pen", "forms", "whiteout"].includes(activeTool) && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
                  )}
                </button>
              </div>

              {/* Pinned Undo & Clear Actions on Mobile */}
              <div className="flex items-center gap-1 pl-1 border-l border-sky-500/20">
                <button
                  onClick={handleUndo}
                  disabled={!file}
                  className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl text-slate-300 bg-slate-900/60 border border-white/5 active:scale-95 disabled:opacity-30 cursor-pointer"
                  aria-label="Undo last action"
                  title="Undo"
                >
                  <Undo2 className="w-[18px] h-[18px]" />
                </button>
                <button
                  onClick={handleClearPage}
                  disabled={!file}
                  className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl text-rose-300 bg-slate-900/60 border border-white/5 active:scale-95 disabled:opacity-30 cursor-pointer"
                  aria-label="Clear page edits"
                  title="Clear Page"
                >
                  <Trash2 className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>

            {/* Desktop Ribbon Buttons (sm:flex) */}
            <div className="hidden sm:flex relative px-3 sm:px-4 py-2.5 items-center justify-between gap-2 sm:gap-3 w-full">
              
              {/* Grouped Tool Buttons with Illuminated Gradient Dividers */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {TOOL_GROUPS.map((group, groupIdx) => (
                  <div key={group.id} className="flex items-center gap-1 sm:gap-1.5">
                    {groupIdx > 0 && (
                      <div
                        className="w-[1px] h-6 bg-gradient-to-b from-transparent via-sky-400/50 to-transparent shrink-0 mx-1 sm:mx-2"
                        aria-hidden="true"
                      />
                    )}
                    {group.tools.map((tool) => {
                      const Icon = tool.icon;
                      const isActive = activeTool === tool.id;
                      return (
                        <div key={tool.id} className="relative group">
                          <button
                            onClick={() => handleSelectTool(tool.id as EditorTool)}
                            className={`relative inline-flex items-center justify-center p-2 sm:p-2.5 rounded-xl transition-all duration-200 active:scale-95 cursor-pointer ${
                              isActive
                                ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold shadow-[0_0_16px_rgba(56,189,248,0.65)] ring-1 ring-sky-300/60 scale-105"
                                : "text-slate-400 bg-slate-900/50 border border-white/5 hover:text-sky-200 hover:bg-sky-500/15 hover:border-sky-400/40 hover:scale-105 hover:shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                            }`}
                            aria-label={tool.label}
                            title={tool.label}
                          >
                            <Icon className="w-[18px] h-[18px]" />
                          </button>

                          {/* Futuristic HUD Floating Tooltip (Floats Above Button) */}
                          <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 transform translate-y-1 group-hover:translate-y-0 z-[70] whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#071224]/98 border border-sky-400/60 text-sky-200 text-[11px] font-mono shadow-[0_8px_24px_rgba(0,0,0,0.85),0_0_12px_rgba(56,189,248,0.4)] backdrop-blur-xl flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
                            <span>{tool.label}</span>
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#071224] border-r border-b border-sky-400/60 rotate-45" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* History Controls (Undo & Clear) with Illuminated Gradient Divider */}
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 pl-1">
                <div
                  className="w-[1px] h-6 bg-gradient-to-b from-transparent via-sky-400/50 to-transparent shrink-0 mx-1 sm:mx-2"
                  aria-hidden="true"
                />
                
                <div className="relative group">
                  <button
                    onClick={handleUndo}
                    disabled={!file}
                    className="p-2 sm:p-2.5 rounded-xl text-slate-400 bg-slate-900/50 border border-white/5 hover:text-sky-200 hover:bg-sky-500/15 hover:border-sky-400/40 hover:scale-105 hover:shadow-[0_0_12px_rgba(56,189,248,0.25)] active:scale-95 disabled:opacity-30 disabled:hover:scale-100 disabled:hover:shadow-none transition-all duration-200 cursor-pointer"
                    aria-label="Undo last action"
                    title="Undo Action"
                  >
                    <Undo2 className="w-[18px] h-[18px]" />
                  </button>
                  <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 transform translate-y-1 group-hover:translate-y-0 z-[70] whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#071224]/98 border border-sky-400/60 text-sky-200 text-[11px] font-mono shadow-[0_8px_24px_rgba(0,0,0,0.85),0_0_12px_rgba(56,189,248,0.4)] backdrop-blur-xl flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_#38bdf8]" />
                    <span>Undo (Ctrl+Z)</span>
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#071224] border-r border-b border-sky-400/60 rotate-45" />
                  </div>
                </div>

                <div className="relative group">
                  <button
                    onClick={handleClearPage}
                    disabled={!file}
                    className="p-2 sm:p-2.5 rounded-xl text-slate-400 bg-slate-900/50 border border-white/5 hover:text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/40 hover:scale-105 hover:shadow-[0_0_12px_rgba(244,63,94,0.25)] active:scale-95 disabled:opacity-30 disabled:hover:scale-100 disabled:hover:shadow-none transition-all duration-200 cursor-pointer"
                    aria-label="Clear all edits on current page"
                    title="Clear Page Edits"
                  >
                    <Trash2 className="w-[18px] h-[18px]" />
                  </button>
                  <div className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-150 transform translate-y-1 group-hover:translate-y-0 z-[70] whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#071224]/98 border border-rose-400/60 text-rose-200 text-[11px] font-mono shadow-[0_8px_24px_rgba(0,0,0,0.85),0_0_12px_rgba(244,63,94,0.4)] backdrop-blur-xl flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_#f43f5e]" />
                    <span>Clear Page Edits</span>
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#071224] border-r border-b border-rose-400/60 rotate-45" />
                  </div>
                </div>
              </div>

            </div>

            {/* Secondary Contextual Tool Options Bar */}
            <div className="relative rounded-b-2xl bg-[#050c18]/90 border-t border-sky-500/15 py-2 px-3 sm:px-4 text-xs overflow-x-auto w-full max-w-full no-scrollbar">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 min-w-0">
                
                {/* 1. DIRECT IN-PLACE TEXT CONTROLS */}
                {activeTool === "text" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-sky-200 font-bold flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5 text-sky-400" />
                        <span>Direct In-Place PDF Text Editor:</span>
                      </span>
                      <span className="text-xs text-slate-400 hidden lg:inline">
                        Click any existing text in the PDF to edit, rewrite, change font, or erase it. Click empty space to add new text.
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400 shadow-[0_0_8px_#38bdf8]"></span>
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 font-mono">
                          {extractedTexts.length} editable text blocks active
                        </span>
                      </div>

                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 text-xs hover:text-sky-300 transition-colors" title="Toggle visual bounding boxes around detected PDF text">
                        <input
                          type="checkbox"
                          checked={showTextOutlines}
                          onChange={(e) => setShowTextOutlines(e.target.checked)}
                          className="rounded accent-sky-400"
                        />
                        <span>Highlight Text Boxes</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* 2. HIGHLIGHT CONTROLS */}
                {activeTool === "highlight" && (
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs">Highlighter Color:</span>
                    <div className="flex items-center gap-1.5">
                      {HIGHLIGHT_COLORS.map((hc) => (
                        <button
                          key={hc.name}
                          onClick={() => setHighlightColor(hc.value)}
                          style={{ backgroundColor: hc.value }}
                          className={`w-6 h-6 rounded-full border transition-all ${
                            highlightColor === hc.value
                              ? "ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950 scale-110 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                              : "border-white/20 hover:scale-105"
                          }`}
                          title={`Select ${hc.name} highlighter`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2 border-l border-sky-500/20 pl-3">
                      <span className="text-slate-400 text-xs">Thickness:</span>
                      <input
                        type="range"
                        min={12}
                        max={36}
                        value={highlightWidth}
                        onChange={(e) => setHighlightWidth(parseInt(e.target.value))}
                        className="w-24 accent-sky-400 cursor-pointer"
                        title="Adjust highlighter stroke thickness"
                      />
                      <span className="font-mono text-sky-300 text-xs">{highlightWidth}px</span>
                    </div>
                  </div>
                )}

                {/* 3. SIGN CONTROLS */}
                {activeTool === "sign" && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsSignModalOpen(true)}
                      className="px-3 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 hover:text-white font-medium text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      title="Open signature modal to draw, type, or upload signature"
                    >
                      <PenTool className="w-3.5 h-3.5 text-sky-400" />
                      <span>{savedSignatureUrl ? "Change Signature" : "Create Signature"}</span>
                    </button>
                    {savedSignatureUrl && (
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_8px_#34d399]"></span>
                        </span>
                        <span className="text-emerald-400 font-medium">Signature Armed</span>
                        <span className="text-slate-400 text-[11px]">• Click anywhere on page to place</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. FORMS / SYMBOLS CONTROLS */}
                {activeTool === "forms" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 text-xs">Select Symbol:</span>
                    {[
                      { id: "check", label: "✓ Checkmark", tip: "Stamp verification checkmark (✓)" },
                      { id: "cross", label: "✗ Cross", tip: "Stamp rejection cross (✗)" },
                      { id: "radio", label: "● Bullet", tip: "Stamp list bullet (●)" },
                      { id: "date", label: "📅 Date Stamp", tip: "Stamp current date" },
                      { id: "approved", label: "APPROVED", tip: "Stamp official APPROVED badge" },
                      { id: "confidential", label: "CONFIDENTIAL", tip: "Stamp bold CONFIDENTIAL badge" },
                    ].map((sym) => (
                      <button
                        key={sym.id}
                        onClick={() => setActiveSymbol(sym.id as SymbolType)}
                        title={sym.tip}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium border transition-all cursor-pointer ${
                          activeSymbol === sym.id
                            ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 border-sky-300 font-bold shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                            : "bg-slate-900/60 border-white/10 text-slate-400 hover:text-white hover:border-sky-500/30"
                        }`}
                      >
                        {sym.label}
                      </button>
                    ))}
                    <span className="text-slate-500 text-[11px] hidden md:inline">• Click document to stamp</span>
                  </div>
                )}

                {/* 5. WHITEOUT & REDACT */}
                {(activeTool === "whiteout" || activeTool === "redact") && (
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <div className={`w-3.5 h-3.5 rounded ${activeTool === "whiteout" ? "bg-white border border-slate-400 shadow-[0_0_8px_rgba(255,255,255,0.4)]" : "bg-slate-950 border border-sky-500/40 shadow-[0_0_8px_rgba(56,189,248,0.25)]"}`} />
                    <span className="text-slate-300">
                      {activeTool === "whiteout"
                        ? "Whiteout: Click and drag over text or areas to cover with clean white"
                        : "Redact: Click and drag over confidential records to blackout permanently"}
                    </span>
                  </div>
                )}

                {/* 6. SHAPES CONTROLS */}
                {activeTool === "shapes" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1">
                      {[
                        { id: "rectangle", label: "Rectangle", tip: "Draw rectangle or square box" },
                        { id: "circle", label: "Circle", tip: "Draw circle or ellipse" },
                        { id: "line", label: "Line", tip: "Draw straight rule line" },
                        { id: "arrow", label: "Arrow", tip: "Draw directional pointer arrow" },
                      ].map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setActiveShape(s.id as ShapeType)}
                          title={s.tip}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            activeShape === s.id
                              ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 border-sky-300 font-bold shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                              : "bg-slate-900/60 border-white/10 text-slate-400 hover:text-white hover:border-sky-500/30"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    {/* Shape Color */}
                    <div className="flex items-center gap-1 border-l border-sky-500/20 pl-2">
                      {COLORS.slice(0, 5).map((c) => (
                        <button
                          key={c.value}
                          onClick={() => setShapeColor(c.value)}
                          style={{ backgroundColor: c.value }}
                          className={`w-5 h-5 rounded-full border transition-all ${
                            shapeColor === c.value
                              ? "ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950 scale-110 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                              : "border-white/20 hover:scale-105"
                          }`}
                          title={c.name}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 border-l border-sky-500/20 pl-2">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-sky-300 transition-colors">
                        <input
                          type="checkbox"
                          checked={fillShape}
                          onChange={(e) => setFillShape(e.target.checked)}
                          className="rounded accent-sky-400"
                        />
                        <span>Fill</span>
                      </label>
                    </div>
                    <span className="text-slate-500 text-[11px] hidden md:inline">• Drag on page to draw shape</span>
                  </div>
                )}

                {/* 7. IMAGE STAMP CONTROLS */}
                {activeTool === "image" && (
                  <div className="flex items-center gap-3">
                    <label className="px-3 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 hover:text-white font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-sm">
                      <Upload className="w-3.5 h-3.5 text-sky-400" />
                      <span>Choose Stamp Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const imgF = e.target.files?.[0];
                          if (imgF) handleImageStampUpload(imgF);
                        }}
                        className="hidden"
                      />
                    </label>
                    {stampedImageUrl && (
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400 shadow-[0_0_8px_#38bdf8]"></span>
                        </span>
                        <span className="text-sky-300 font-medium">Stamp Armed</span>
                        <span className="text-slate-400 text-[11px]">• Click page to place image</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 8. PEN CONTROLS */}
                {activeTool === "pen" && (
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs">Pen Color:</span>
                    <div className="flex items-center gap-1">
                      {COLORS.map((c) => (
                        <button
                          key={c.value}
                          onClick={() => setPenColor(c.value)}
                          style={{ backgroundColor: c.value }}
                          className={`w-5 h-5 rounded-full border transition-all ${
                            penColor === c.value
                              ? "ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950 scale-110 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                              : "border-white/20 hover:scale-105"
                          }`}
                          title={c.name}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2 border-l border-sky-500/20 pl-2">
                      <span className="text-slate-400 text-xs">Width:</span>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                        className="w-20 accent-sky-400 cursor-pointer"
                      />
                      <span className="font-mono text-sky-300 text-xs">{strokeWidth}px</span>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MOBILE MORE TOOLS BOTTOM DRAWER                                           */}
      {/* ========================================================================= */}
      {isMobileMoreOpen && (
        <div className="fixed inset-0 z-50 sm:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full rounded-t-3xl bg-[#071224]/98 backdrop-blur-2xl border-t border-sky-500/30 p-5 shadow-2xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-200">
            <div className="w-12 h-1.5 bg-slate-700/80 rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">All PDF Tools &amp; Actions</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMoreOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close tools drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[60vh] py-3 space-y-4 no-scrollbar">
              {/* Section 1: Extended Tools */}
              <div>
                <p className="text-[11px] font-mono text-sky-400 uppercase tracking-wider mb-2 font-semibold">
                  Drawing, Shapes &amp; Media
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "shapes", label: "Geometric Shapes", desc: "Rectangles, circles, arrows", icon: Circle },
                    { id: "image", label: "Stamp Image", desc: "Upload & stamp image", icon: ImageIcon },
                    { id: "pen", label: "Freehand Pen", desc: "Draw & sketch freehand", icon: Stamp },
                    { id: "forms", label: "Check & Symbols", desc: "Checkmarks, crosses, dates", icon: CheckSquare },
                    { id: "whiteout", label: "Whiteout Erase", desc: "Cover areas with white", icon: Square },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = activeTool === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          handleSelectTool(t.id as EditorTool);
                          setIsMobileMoreOpen(false);
                        }}
                        className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 border-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.5)] font-bold"
                            : "bg-slate-900/80 border-white/5 text-slate-200 hover:border-sky-500/40 active:scale-95"
                        }`}
                      >
                        <div className={`p-2 rounded-xl shrink-0 ${isActive ? "bg-slate-950/20 text-slate-950" : "bg-sky-500/15 text-sky-400"}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{t.label}</p>
                          <p className={`text-[10px] truncate mt-0.5 ${isActive ? "text-slate-900" : "text-slate-400"}`}>{t.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Core Tools Quick Access */}
              <div>
                <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 font-semibold">
                  Core Annotation Tools
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "text", label: "Direct Text Edit", desc: "Edit or add PDF text", icon: Type },
                    { id: "sign", label: "Digital Signature", desc: "Sign or draw signature", icon: PenTool },
                    { id: "highlight", label: "Highlighter", desc: "Highlight text sections", icon: Highlighter },
                    { id: "redact", label: "Blackout Redact", desc: "Cover confidential data", icon: ShieldCheck },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = activeTool === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          handleSelectTool(t.id as EditorTool);
                          setIsMobileMoreOpen(false);
                        }}
                        className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 border-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.5)] font-bold"
                            : "bg-slate-900/80 border-white/5 text-slate-200 hover:border-sky-500/40 active:scale-95"
                        }`}
                      >
                        <div className={`p-2 rounded-xl shrink-0 ${isActive ? "bg-slate-950/20 text-slate-950" : "bg-sky-500/15 text-sky-400"}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{t.label}</p>
                          <p className={`text-[10px] truncate mt-0.5 ${isActive ? "text-slate-900" : "text-slate-400"}`}>{t.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: History Actions */}
              <div className="pt-2 border-t border-white/10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleUndo();
                    setIsMobileMoreOpen(false);
                  }}
                  disabled={!file}
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-slate-200 hover:text-sky-300 text-xs font-semibold active:scale-95 disabled:opacity-40"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Undo Last Action</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClearPage();
                    setIsMobileMoreOpen(false);
                  }}
                  disabled={!file}
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-rose-300 hover:text-rose-200 text-xs font-semibold active:scale-95 disabled:opacity-40"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear Page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN DOCUMENT VIEWPORT & CANVAS WORKSPACE                                 */}
      {/* ========================================================================= */}
      <main className="flex-1 flex flex-col items-center justify-start p-2 sm:p-8 bg-[#07101c] pb-24 sm:pb-8">
        
        {/* Upload State if no file is selected */}
        {!file && (
          <div className="w-full flex flex-col items-center space-y-8 my-auto py-6">
            <div className="text-center space-y-3 max-w-2xl px-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 text-xs font-mono">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Client-Side • Zero Server Uploads • No Watermarks</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Free Online PDF Editor &amp; Signer
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl mx-auto">
                Edit PDF online free with zero sign-up and no watermarks. Modify existing text, draw digital signatures, whiteout outdated sections, and blackout confidential records directly in your browser.
              </p>
            </div>

            <div
              onDragOver={handleDragOver}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`max-w-xl w-full text-center p-8 sm:p-12 rounded-3xl transition-all duration-200 border space-y-6 ${
                isDragging
                  ? "border-sky-400 bg-sky-500/15 shadow-[0_0_40px_rgba(56,189,248,0.35)] scale-[1.02] ring-2 ring-sky-400/50"
                  : "bg-[#0a0a0a] border-white/10 shadow-2xl hover:border-white/20"
              }`}
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-inner transition-all ${
                  isDragging
                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/40 scale-110"
                    : "bg-white/[0.06] border border-white/10 text-white"
                }`}
              >
                <Upload className={`w-8 h-8 ${isDragging ? "animate-bounce text-sky-300" : ""}`} />
              </div>

              <div className="space-y-2">
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {isDragging ? "Drop your PDF right here!" : "Upload PDF to Begin Editing"}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  {isDragging
                    ? "Release mouse button to immediately load and edit your document."
                    : "Drag and drop your document here, or click to browse. Processing is 100% private and runs locally in your browser memory."}
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer transition-all shadow-lg shadow-sky-500/20 active:scale-[0.99]">
                <Upload className="w-4 h-4" />
                <span>Select PDF Document</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        {/* Document Editing Canvas */}
        {file && (
          <div className="w-full max-w-5xl flex flex-col items-center space-y-4">
            
            {/* Page Navigation & Zoom Floating HUD Controls */}
            <div className="flex flex-wrap items-center justify-between w-full max-w-3xl px-4 py-2 rounded-2xl bg-[#071224]/85 backdrop-blur-xl border border-sky-500/20 shadow-[0_8px_30px_rgba(0,0,0,0.6),0_0_15px_rgba(56,189,248,0.1)] text-xs font-mono gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1 || loading}
                  className="p-1.5 rounded-lg bg-slate-900/60 border border-white/5 hover:bg-sky-500/15 hover:border-sky-400/30 hover:text-sky-300 disabled:opacity-30 text-white transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-slate-300">
                  Page <strong className="text-sky-300 font-bold">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong>
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage >= totalPages || loading}
                  className="p-1.5 rounded-lg bg-slate-900/60 border border-white/5 hover:bg-sky-500/15 hover:border-sky-400/30 hover:text-sky-300 disabled:opacity-30 text-white transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Middle Action: Change PDF Document */}
              <label
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/70 border border-sky-500/25 hover:border-sky-400/50 hover:bg-sky-500/10 text-sky-300 hover:text-white transition-all cursor-pointer text-[11px] font-semibold"
                title="Upload another PDF document"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>Change PDF</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>

              {/* Zoom Controls */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setZoomScale(Math.max(0.7, zoomScale - 0.15))}
                    className="p-1.5 rounded-lg bg-slate-900/60 border border-white/5 hover:bg-sky-500/15 hover:border-sky-400/30 hover:text-sky-300 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sky-300 font-mono text-[11px] w-12 text-center">
                    {Math.round(zoomScale * 100)}%
                  </span>
                  <button
                    onClick={() => setZoomScale(Math.min(1.6, zoomScale + 0.15))}
                    className="p-1.5 rounded-lg bg-slate-900/60 border border-white/5 hover:bg-sky-500/15 hover:border-sky-400/30 hover:text-sky-300 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Canvas Stack (PDF background + Interactive Overlay + Text Layer) */}
            <div
              onDragOver={handleDragOver}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative w-full max-w-5xl rounded-2xl transition-all duration-200 overflow-hidden flex flex-col ${
                isDragging
                  ? "border-sky-400 bg-sky-500/10 ring-4 ring-sky-500/30 shadow-[0_0_50px_rgba(56,189,248,0.3)]"
                  : "bg-[#071224]/50 border border-sky-500/15 shadow-[0_12px_40px_-4px_rgba(0,0,0,0.8)]"
              }`}
            >
              {/* Drag over visual overlay when dragging a new file over the active editor */}
              {isDragging && (
                <div className="absolute inset-0 z-50 bg-[#071224]/92 backdrop-blur-sm border-2 border-dashed border-sky-400 rounded-2xl flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                  <div className="w-16 h-16 rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-400/40 flex items-center justify-center mb-3 shadow-lg shadow-sky-500/20 animate-bounce">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white tracking-tight">Drop New PDF to Replace Document</h3>
                  <p className="text-xs text-sky-300 font-mono mt-1">Release mouse button to open and edit this document</p>
                </div>
              )}
              {/* Dedicated Viewport with custom smooth scrolling */}
              <div
                ref={scrollViewportRef}
                id="pdf-viewport-container"
                className="w-full max-h-[calc(100vh-14rem)] min-h-[460px] overflow-y-auto overflow-x-auto p-2 sm:p-6 flex justify-center items-start scroll-smooth"
                style={{ scrollbarGutter: "stable" }}
              >
                <div className="relative rounded-lg shadow-2xl overflow-hidden border border-white/20 bg-white shrink-0 max-w-full my-auto">
                {loading && (
                  <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4">
                    <RefreshCw className="w-8 h-8 text-white animate-spin mb-2" />
                    <span className="text-xs text-zinc-300 font-mono">Rendering Page {currentPage}...</span>
                  </div>
                )}

                {/* Base Canvas: PDF Page Background */}
                <canvas ref={pdfCanvasRef} className="block" />

                {/* Overlay Canvas: Captures Drawings, Annotations & Text Cover-Ups */}
                <canvas
                  ref={overlayCanvasRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  className="absolute inset-0 z-20 cursor-crosshair"
                  style={{
                    touchAction: activeTool === "pen" || activeTool === "highlight" ? "none" : "pan-x pan-y",
                  }}
                />

              {/* Interactive Text Detection Layer */}
              {activeTool === "text" && (
                <div className="absolute inset-0 z-25 pointer-events-none">
                  {extractedTexts.map((item) => {
                    const isEdited = editedTextsMapRef.current
                      .get(currentPage)
                      ?.has(item.id);
                    const existingEdit = editedTextsMapRef.current
                      .get(currentPage)
                      ?.get(item.id);
                    const isCurrentActive = activeEditingItem?.id === item.id;

                    if (isCurrentActive) return null;

                    return (
                      <div
                        key={item.id}
                        onClick={(e) => {
                          e.stopPropagation();

                          const targetFont = existingEdit ? existingEdit.fontFamily : item.fontFamily;
                          loadPdfFontById(targetFont);

                          setActiveEditingItem({
                            id: item.id,
                            page: currentPage,
                            originalText: item.str,
                            text: existingEdit ? existingEdit.text : item.str,
                            x: item.x,
                            y: item.y,
                            width: existingEdit ? existingEdit.width : item.width,
                            height: item.height,
                            fontSize: existingEdit ? existingEdit.fontSize : item.fontSize,
                            fontFamily: targetFont,
                            textColor: existingEdit ? existingEdit.textColor : "#000000",
                            bgColor: existingEdit ? existingEdit.bgColor : "#ffffff",
                            isBold: existingEdit ? existingEdit.isBold : false,
                            isItalic: existingEdit ? existingEdit.isItalic : false,
                            isDeleted: existingEdit ? existingEdit.isDeleted : false,
                            isNew: false,
                          });
                        }}
                        style={{
                          position: "absolute",
                          left: `${item.x}px`,
                          top: `${item.y}px`,
                          width: `${existingEdit ? existingEdit.width : item.width}px`,
                          height: `${item.height}px`,
                        }}
                        className={`pointer-events-auto cursor-text transition-all group ${
                          showTextOutlines
                            ? "border border-dashed border-sky-400/50 bg-sky-500/5 hover:border-sky-400 hover:bg-sky-500/15 rounded"
                            : "border border-transparent hover:border-dashed hover:border-sky-400/60 hover:bg-sky-500/10 rounded"
                        }`}
                        title={`Click to edit: "${existingEdit ? existingEdit.text : item.str}"`}
                      >
                        <span className="hidden group-hover:flex items-center gap-1 absolute -top-5 left-0 bg-sky-600 text-white text-[9px] font-medium px-1.5 py-0.5 rounded shadow whitespace-nowrap pointer-events-none z-30">
                          ✏️ Edit Text
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Inline Active Text Editor & Floating Ribbon */}
              {activeTool === "text" && activeEditingItem && (
                <div
                  style={{
                    position: "absolute",
                    left: `${activeEditingItem.x}px`,
                    top: `${activeEditingItem.y}px`,
                    zIndex: 50,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col items-start"
                >
                  {/* Floating Action Ribbon right above text */}
                  <div className="fixed bottom-20 inset-x-3 sm:absolute sm:bottom-full sm:inset-x-auto sm:left-0 mb-2 bg-[#071224]/98 sm:bg-[#071224]/95 backdrop-blur-xl border border-sky-500/30 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.85),0_0_20px_rgba(56,189,248,0.2)] p-1.5 flex items-center gap-1.5 z-50 whitespace-nowrap text-xs overflow-x-auto max-w-[calc(100vw-24px)] no-scrollbar">
                    {/* Searchable HUD Font Picker */}
                    <FontPicker
                      value={activeEditingItem.fontFamily}
                      onChange={(newFontId) => {
                        setActiveEditingItem({
                          ...activeEditingItem,
                          fontFamily: newFontId,
                        });
                        loadPdfFontById(newFontId);
                      }}
                    />

                    {/* Font Size Stepper */}
                    <div className="flex items-center gap-1 bg-[#222222] rounded-lg px-1.5 py-0.5 border border-white/10">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveEditingItem({
                            ...activeEditingItem,
                            fontSize: Math.max(8, activeEditingItem.fontSize - 1),
                          })
                        }
                        className="text-zinc-400 hover:text-white px-1 font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="font-mono text-zinc-200 text-xs w-8 text-center">
                        {activeEditingItem.fontSize}px
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveEditingItem({
                            ...activeEditingItem,
                            fontSize: Math.min(72, activeEditingItem.fontSize + 1),
                          })
                        }
                        className="text-zinc-400 hover:text-white px-1 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>

                    {/* Bold & Italic */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveEditingItem({
                          ...activeEditingItem,
                          isBold: !activeEditingItem.isBold,
                        })
                      }
                      className={`px-2 py-1 rounded font-bold transition-colors ${
                        activeEditingItem.isBold
                          ? "bg-white text-black"
                          : "text-zinc-400 hover:text-white bg-white/5"
                      }`}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveEditingItem({
                          ...activeEditingItem,
                          isItalic: !activeEditingItem.isItalic,
                        })
                      }
                      className={`px-2 py-1 rounded italic transition-colors ${
                        activeEditingItem.isItalic
                          ? "bg-white text-black"
                          : "text-zinc-400 hover:text-white bg-white/5"
                      }`}
                    >
                      I
                    </button>

                    {/* Text Color Swatches */}
                    <div className="flex items-center gap-1 border-l border-white/15 pl-1.5">
                      {["#000000", "#1e293b", "#dc2626", "#2563eb", "#16a34a", "#ffffff"].map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() =>
                            setActiveEditingItem({
                              ...activeEditingItem,
                              textColor: col,
                            })
                          }
                          style={{ backgroundColor: col }}
                          className={`w-4 h-4 rounded-full border ${
                            activeEditingItem.textColor === col
                              ? "ring-2 ring-blue-500 scale-110"
                              : "border-white/20"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Erase / Whiteout Button */}
                    <button
                      type="button"
                      onClick={() => {
                        commitTextEdit({
                          ...activeEditingItem,
                          isDeleted: true,
                          text: "",
                        });
                      }}
                      className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs flex items-center gap-1"
                      title="Cover and erase this text from the PDF"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span className="hidden sm:inline">Erase</span>
                    </button>

                    {/* Revert Button if already edited */}
                    {!activeEditingItem.isNew && (
                      <button
                        type="button"
                        onClick={() =>
                          revertTextEdit(
                            activeEditingItem.id,
                            activeEditingItem.page
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-xs"
                        title="Revert back to original PDF text"
                      >
                        Revert
                      </button>
                    )}

                    {/* Done Button */}
                    <button
                      type="button"
                      onClick={() => commitTextEdit(activeEditingItem)}
                      className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1 shadow"
                    >
                      <Check className="w-3 h-3" />
                      <span>Done</span>
                    </button>

                    {/* Cancel */}
                    <button
                      type="button"
                      onClick={() => setActiveEditingItem(null)}
                      className="p-1 text-zinc-400 hover:text-white rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Inline Editable Input Field */}
                  <input
                    type="text"
                    autoFocus
                    value={activeEditingItem.text}
                    onChange={(e) =>
                      setActiveEditingItem({
                        ...activeEditingItem,
                        text: e.target.value,
                      })
                    }
                    onBlur={(e) => {
                      if (
                        e.relatedTarget &&
                        (e.currentTarget.parentElement?.contains(e.relatedTarget as Node) ||
                         (e.relatedTarget as HTMLElement).closest(".font-picker-container"))
                      ) {
                        return;
                      }
                      commitTextEdit(activeEditingItem);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        commitTextEdit(activeEditingItem);
                      } else if (e.key === "Escape") {
                        setActiveEditingItem(null);
                      }
                    }}
                    style={{
                      width: `${Math.max(activeEditingItem.width + 30, 160)}px`,
                      height: `${Math.max(activeEditingItem.height + 6, 30)}px`,
                      fontSize: `${activeEditingItem.fontSize}px`,
                      fontFamily: getPdfFontById(activeEditingItem.fontFamily).css,
                      color: activeEditingItem.textColor,
                      fontWeight: activeEditingItem.isBold ? "bold" : "normal",
                      fontStyle: activeEditingItem.isItalic ? "italic" : "normal",
                      backgroundColor: activeEditingItem.bgColor || "#ffffff",
                    }}
                    className="border-2 border-sky-400 rounded px-1.5 outline-none shadow-2xl text-left"
                  />
                </div>
              )}
                </div>
              </div>
            </div>

            {/* Bottom Hint */}
            <div className="text-zinc-500 text-[11px] font-mono flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-zinc-400" />
              <span>Pure Client-Side Canvas • Changes are saved to memory per page</span>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* COMPREHENSIVE ON-PAGE SEO, PAA FAQS & INTERNAL LINKING SECTION            */}
        {/* ========================================================================= */}
        <section className="w-full max-w-5xl mx-auto mt-16 px-4 pb-20 space-y-16 text-zinc-300">
          
          {/* Section 1: Core Value Proposition & Differentiators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">100% Client-Side Privacy</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your documents never leave your browser. All PDF rendering, text parsing, and exports run locally in memory via JavaScript and WebAssembly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center text-blue-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Zero Sign-Up &amp; No Watermark</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                No email registration, no subscriptions, and no trial countdowns. Export clean, watermark-free PDFs ready for professional presentation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 flex items-center justify-center text-purple-400">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Sign, Redact &amp; Annotate</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Draw digital signatures, blackout confidential personal data, whiteout outdated terms, add stamps, or edit existing text lines in-place.
              </p>
            </div>
          </div>

          {/* Section 2: Deep Editorial Guide */}
          <div className="p-8 sm:p-10 rounded-3xl bg-[#0a0a0a] border border-white/10 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                High-Speed Browser Document Studio
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Instant, Private, In-Browser Document Editing
              </h2>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              ToolOut provides a fast and secure way to <strong className="text-zinc-200">edit PDF online free</strong> without installing heavy desktop software, registering an account, or exposing sensitive files to remote servers. Whether you are signing an employment contract, blacking out bank numbers, or correcting a typo on an invoice, you can finish your task in seconds using our <strong className="text-zinc-200">free pdf editor no watermark</strong> solution.
            </p>

            <div className="border-t border-white/10 pt-6 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>How It Works: 100% Client-Side Privacy</span>
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Conventional online converters transmit your files across the internet to store and render them on third-party cloud servers. ToolOut eliminates this vulnerability entirely: our engine processes your document inside your local browser memory sandbox. No PDF bytes are ever sent over a network. That makes ToolOut the trusted <strong className="text-zinc-200">pdf editor no sign up</strong> platform for lawyers, financial analysts, students, and remote teams handling confidential agreements, tax records, and medical forms under strict GDPR or NDA terms.
              </p>
            </div>

            {/* Step-by-Step Guide */}
            <div className="border-t border-white/10 pt-6 space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                How to Edit Your PDF Online in 3 Simple Steps
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/5 space-y-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">STEP 01</span>
                  <h4 className="text-sm font-semibold text-white">Open Your Document</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Drag and drop your PDF file into the editor workspace or select it from your device storage. It renders immediately with zero upload wait time.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/5 space-y-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">STEP 02</span>
                  <h4 className="text-sm font-semibold text-white">Make Your Adjustments</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Click detected text blocks to update wording, draw or type a legal signature, blackout sensitive data, or insert high-res image stamps.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/5 space-y-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">STEP 03</span>
                  <h4 className="text-sm font-semibold text-white">Export &amp; Download</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Click &ldquo;Download PDF&rdquo; to save your modified document instantly to your local disk. No email gates, no paywalls, and no branding watermarks.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: PAA (People Also Ask) FAQ Section */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
                Everything you need to know about editing, signing, and exporting PDFs in your browser without software subscriptions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 space-y-2">
                <h3 className="text-base font-semibold text-white flex items-start gap-2">
                  <span className="text-emerald-400 font-mono text-sm">Q.</span>
                  <span>How can I edit a PDF online for free without signing up?</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  Most online utilities force users to register an email address or start a trial before allowing a file download. With ToolOut, you simply open the page, drag your file into the workspace, make your edits, and download the finished file immediately. There is no account creation, paywall, or email verification.
                </p>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 space-y-2">
                <h3 className="text-base font-semibold text-white flex items-start gap-2">
                  <span className="text-emerald-400 font-mono text-sm">Q.</span>
                  <span>Can I edit existing text in a PDF file directly in my browser?</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  Yes. ToolOut includes direct in-place text editing allowing you to click detected text blocks to modify, correct, or restyle copy directly. You can also overlay new text, whiteout outdated sections, and add annotations without reformatting the layout.
                </p>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 space-y-2">
                <h3 className="text-base font-semibold text-white flex items-start gap-2">
                  <span className="text-emerald-400 font-mono text-sm">Q.</span>
                  <span>Is it safe to edit confidential PDFs with ToolOut?</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  Yes. ToolOut operates on a strict zero-server architecture. Your document is processed strictly within your web browser’s local sandbox memory. Because no data is transmitted to an external server or cloud database, your files remain completely private and compliant with GDPR, HIPAA, and corporate confidentiality policies.
                </p>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 space-y-2">
                <h3 className="text-base font-semibold text-white flex items-start gap-2">
                  <span className="text-emerald-400 font-mono text-sm">Q.</span>
                  <span>How do I add a signature to a PDF without paying for software?</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  Select the &ldquo;Sign&rdquo; tool in our editor toolbar. You can draw your signature using your mouse or touchscreen, type a styled signature, or upload a signature image file. Position it anywhere on your document, resize as needed, and export your signed PDF instantly without subscription fees.
                </p>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 space-y-2 md:col-span-2">
                <h3 className="text-base font-semibold text-white flex items-start gap-2">
                  <span className="text-emerald-400 font-mono text-sm">Q.</span>
                  <span>Why do online PDF editors add watermarks or require an email?</span>
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  Commercial services like Smallpdf and Adobe Acrobat run expensive server farms to render PDFs in the cloud, forcing them to convert visitors into paying monthly subscribers through artificial limits, watermarks, and mandatory signups. ToolOut delegates document processing directly to your browser&apos;s WebAssembly engine, allowing us to keep this tool 100% free and private forever with zero watermarks.
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Contextual Internal Linking Hub */}
          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">Related Free Online Tools</h3>
                <p className="text-xs text-zinc-400">
                  Boost your productivity with other zero-signup, client-side utilities from ToolOut.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>View All 20+ Free Tools</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <Link
                href="/tools/resume-builder"
                className="group p-4 rounded-2xl bg-[#111111] border border-white/5 hover:border-emerald-400/30 hover:bg-[#151515] transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-emerald-400">Career Studio</span>
                  <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                    ATS Harvard Resume Builder
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Build ATS-compliant resumes that pass Workday, Taleo, and Greenhouse screening filters.
                  </p>
                </div>
                <div className="pt-3 flex items-center text-[11px] text-zinc-500 group-hover:text-zinc-300 font-mono">
                  <span>Create Resume &rarr;</span>
                </div>
              </Link>

              <Link
                href="/tools/pdf-suite"
                className="group p-4 rounded-2xl bg-[#111111] border border-white/5 hover:border-blue-400/30 hover:bg-[#151515] transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-blue-400">Document Suite</span>
                  <h4 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                    PDF Suite &amp; Converter
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Convert PDF to Word for full text editing, merge multiple files, or compress document size.
                  </p>
                </div>
                <div className="pt-3 flex items-center text-[11px] text-zinc-500 group-hover:text-zinc-300 font-mono">
                  <span>Open PDF Suite &rarr;</span>
                </div>
              </Link>

              <Link
                href="/tools/invoice-generator"
                className="group p-4 rounded-2xl bg-[#111111] border border-white/5 hover:border-purple-400/30 hover:bg-[#151515] transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-purple-400">Finance Studio</span>
                  <h4 className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors">
                    Free PDF Invoice Generator
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Create clean, itemized business invoices and download print-ready vector PDFs instantly.
                  </p>
                </div>
                <div className="pt-3 flex items-center text-[11px] text-zinc-500 group-hover:text-zinc-300 font-mono">
                  <span>Generate Invoice &rarr;</span>
                </div>
              </Link>

              <Link
                href="/tools/image-resizer"
                className="group p-4 rounded-2xl bg-[#111111] border border-white/5 hover:border-amber-400/30 hover:bg-[#151515] transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-amber-400">Media Utility</span>
                  <h4 className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                    Image Resizer &amp; Compressor
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Compress and resize images before inserting into PDF documents or signature stamps.
                  </p>
                </div>
                <div className="pt-3 flex items-center text-[11px] text-zinc-500 group-hover:text-zinc-300 font-mono">
                  <span>Compress Images &rarr;</span>
                </div>
              </Link>
            </div>
          </div>

          <AdSlot id="toolout-pdf-editor-bottom" format="horizontal" />

        </section>

      </main>

      {/* ========================================================================= */}
      {/* DIGITAL SIGNATURE CREATION MODAL                                         */}
      {/* ========================================================================= */}
      {isSignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#071224]/95 backdrop-blur-xl border border-sky-500/30 p-6 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(56,189,248,0.15)]">
            
            <div className="flex items-center justify-between pb-3 border-b border-sky-500/20">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PenTool className="w-4 h-4 text-sky-400" />
                <span>Create Digital Signature</span>
              </h3>
              <button
                onClick={() => setIsSignModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Tabs: Draw / Type / Upload */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "draw", label: "Draw" },
                { id: "type", label: "Type Name" },
                { id: "upload", label: "Upload PNG" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSignMode(m.id as any)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    signMode === m.id
                      ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 border-sky-300 font-bold shadow-[0_0_12px_rgba(56,189,248,0.5)]"
                      : "bg-slate-900/60 border-white/10 text-slate-400 hover:text-white hover:border-sky-500/30"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* TAB 1: DRAW SIGNATURE */}
            {signMode === "draw" && (
              <div className="space-y-3">
                <div className="relative rounded-2xl bg-white border border-white/20 p-2 overflow-hidden">
                  <canvas
                    ref={signPadRef}
                    width={360}
                    height={140}
                    onMouseDown={handleSignPadMouseDown}
                    onMouseMove={handleSignPadMouseMove}
                    onMouseUp={handleSignPadMouseUp}
                    className="w-full h-36 bg-white cursor-crosshair touch-none"
                  />
                  <button
                    onClick={clearSignPad}
                    className="absolute top-3 right-3 px-2 py-1 rounded bg-black/10 hover:bg-black/20 text-[10px] text-zinc-700 font-mono"
                  >
                    Clear
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500 text-center">Draw your signature above using mouse or touch</p>
              </div>
            )}

            {/* TAB 2: TYPE SIGNATURE */}
            {signMode === "type" && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={typedSignName}
                  onChange={(e) => setTypedSignName(e.target.value)}
                  placeholder="Enter full name..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-sky-500/20 text-white text-sm focus:outline-none focus:border-sky-400"
                />

                {/* Script Font Selection Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {[
                    { id: "caveat", name: "Caveat" },
                    { id: "dancing-script", name: "Dancing" },
                    { id: "great-vibes", name: "Great Vibes" },
                    { id: "pacifico", name: "Pacifico" },
                    { id: "sacramento", name: "Sacramento" },
                    { id: "satisfy", name: "Satisfy" },
                    { id: "alex-brush", name: "Alex Brush" },
                    { id: "kalam", name: "Kalam" },
                  ].map((sf) => (
                    <button
                      key={sf.id}
                      type="button"
                      onClick={() => {
                        setSignFont(sf.id);
                        loadPdfFontById(sf.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap ${
                        signFont === sf.id
                          ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(56,189,248,0.4)]"
                          : "bg-slate-900/60 border border-white/5 text-slate-400 hover:text-white hover:border-sky-500/30"
                      }`}
                      style={{ fontFamily: getPdfFontById(sf.id).css }}
                    >
                      {sf.name}
                    </button>
                  ))}
                </div>

                <div className="h-28 rounded-2xl bg-white flex items-center justify-center p-4">
                  <span
                    className="text-3xl text-black font-cursive"
                    style={{ fontFamily: getPdfFontById(signFont).css }}
                  >
                    {typedSignName || "Signature Preview"}
                  </span>
                </div>
              </div>
            )}

            {/* TAB 3: UPLOAD SIGNATURE */}
            {signMode === "upload" && (
              <div className="space-y-3">
                <label className="border border-dashed border-sky-500/30 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-sky-400 transition-colors">
                  <Upload className="w-8 h-8 text-sky-400 mb-2" />
                  <span className="text-xs font-medium text-slate-200 mb-1">
                    Upload Signature Photo
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    PNG transparent recommended
                  </span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = URL.createObjectURL(f);
                        setSavedSignatureUrl(url);
                        setIsSignModalOpen(false);
                        handleSelectTool("sign");
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsSignModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveSignature}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 text-xs font-bold hover:brightness-110 shadow-[0_0_15px_rgba(56,189,248,0.4)] transition-all active:scale-95 cursor-pointer"
              >
                Use Signature
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FIXED MOBILE BOTTOM ACTION BAR (Thumb Reachable)                           */}
      {/* ========================================================================= */}
      {file && (
        <div className="fixed bottom-3 inset-x-3 z-40 sm:hidden flex items-center justify-between gap-2 p-2 rounded-2xl bg-[#071224]/92 backdrop-blur-xl border border-sky-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.85),0_0_15px_rgba(56,189,248,0.2)]">
          {/* Page Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1 || loading}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-900/80 text-white border border-white/10 active:scale-95 disabled:opacity-30 cursor-pointer"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-xs font-mono text-slate-200 shrink-0">
              <strong className="text-sky-300">{currentPage}</strong>/{totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages || loading}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-900/80 text-white border border-white/10 active:scale-95 disabled:opacity-30 cursor-pointer"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Change PDF on mobile */}
          <label
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-900/80 text-sky-400 border border-sky-500/30 active:scale-95 cursor-pointer shrink-0"
            title="Change PDF document"
          >
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>

          {/* Primary CTA: Download PDF */}
          <button
            onClick={handleSaveAndDownload}
            disabled={saving || !file}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/25 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{saving ? "Exporting..." : "Download PDF"}</span>
          </button>
        </div>
      )}

    </div>
  );
}
