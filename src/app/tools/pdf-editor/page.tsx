"use client";

import { useState, useRef, useEffect, type ComponentType } from "react";
import {
  Upload,
  PenTool,
  Type,
  Square,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Stamp,
  Sparkles,
  Check,
  Undo2,
  Trash2,
  Highlighter,
  Circle,
  ShieldCheck,
  Image as ImageIcon,
  CheckSquare,
  X,
  ZoomIn,
  ZoomOut,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import confetti from "canvas-confetti";
import { ToolShell, PrivacyNote } from "@/components/tool-shell";
import { renderPdfPageToCanvas, saveEditedPdf, type ExtractedPdfText } from "@/lib/pdfEditorCore";
import { getPdfFontById } from "@/lib/pdfFontLibrary";
import { loadPdfFontById } from "@/lib/pdfFontLoader";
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
type SymbolType =
  | "check"
  | "cross"
  | "radio"
  | "date"
  | "approved"
  | "confidential"
  | "draft";

// Authentic PDF ink & stroke palette
const COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Dark Grey", value: "#333333" },
  { name: "Red", value: "#dc2626" },
  { name: "Blue", value: "#2563eb" },
  { name: "Green", value: "#16a34a" },
  { name: "White", value: "#ffffff" },
];

const HIGHLIGHT_COLORS = [
  { name: "Yellow", value: "rgba(250, 204, 21, 0.4)" },
  { name: "Green", value: "rgba(74, 222, 128, 0.4)" },
  { name: "Cyan", value: "rgba(34, 211, 238, 0.4)" },
  { name: "Pink", value: "rgba(244, 114, 182, 0.4)" },
];

const TOOL_GROUPS: {
  id: string;
  name: string;
  tools: {
    id: EditorTool;
    label: string;
    icon: ComponentType<{ className?: string }>;
  }[];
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
      { id: "redact", label: "Blackout Overlay", icon: ShieldCheck },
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

  // 1. Text Tool Options
  const [fontFamily] = useState("inter");
  const [signFont, setSignFont] = useState("caveat");

  // 2. Pen & Freehand Options
  const [penColor, setPenColor] = useState("#2563eb");
  const [strokeWidth, setStrokeWidth] = useState(3);

  // 3. Highlight Options
  const [highlightColor, setHighlightColor] = useState(
    HIGHLIGHT_COLORS[0].value
  );
  const [highlightWidth, setHighlightWidth] = useState(20);

  // 4. Shape Options
  const [activeShape, setActiveShape] = useState<ShapeType>("rectangle");
  const [shapeColor, setShapeColor] = useState("#dc2626");
  const [shapeWidth] = useState(3);
  const [fillShape, setFillShape] = useState(false);

  // 5. Forms / Symbols Options
  const [activeSymbol, setActiveSymbol] = useState<SymbolType>("check");

  // 6. Sign Modal & Active Signature State
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [signMode, setSignMode] = useState<"draw" | "type" | "upload">("draw");
  const [typedSignName, setTypedSignName] = useState("Mritunjay Kumar");
  const [savedSignatureUrl, setSavedSignatureUrl] = useState<string | null>(
    null
  );

  // 7. Image Stamp State
  const [stampedImageUrl, setStampedImageUrl] = useState<string | null>(null);
  const [stampImageObj, setStampImageObj] = useState<HTMLImageElement | null>(
    null
  );

  // Overlays stored per page: pageNumber (1-indexed) -> dataURL
  const pageOverlaysRef = useRef<Map<number, string>>(new Map());
  // Undo history per page
  const historyStackRef = useRef<Map<number, string[]>>(new Map());

  // Direct In-Place PDF Text Editing State
  const [extractedTexts, setExtractedTexts] = useState<ExtractedPdfText[]>([]);
  const [activeEditingItem, setActiveEditingItem] =
    useState<EditedPdfItem | null>(null);
  const [showTextOutlines, setShowTextOutlines] = useState(false);
  const [editedPageCount, setEditedPageCount] = useState(0);
  const [currentPageEdits, setCurrentPageEdits] = useState<
    Map<string, EditedPdfItem>
  >(() => new Map());
  const editedTextsMapRef = useRef<Map<number, Map<string, EditedPdfItem>>>(
    new Map()
  );
  const nextTextIdRef = useRef(0);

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

  const handleSelectTool = (toolId: EditorTool) => {
    if (activeEditingItem) {
      commitTextEdit(activeEditingItem);
    }
    setActiveTool(toolId);
    if (toolId === "sign" && !savedSignatureUrl) {
      setIsSignModalOpen(true);
    }
  };

  const applySingleTextEditToContext = (
    ctx: CanvasRenderingContext2D,
    edit: EditedPdfItem
  ) => {
    const selectedFont = getPdfFontById(edit.fontFamily).css;
    const fontStyle = `${edit.isItalic ? "italic " : ""}${
      edit.isBold ? "bold " : ""
    }${edit.fontSize}px ${selectedFont}`;
    ctx.font = fontStyle;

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

    if (!edit.isDeleted && edit.text) {
      ctx.font = fontStyle;
      ctx.fillStyle = edit.textColor || "#000000";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(edit.text, edit.x, edit.y + edit.fontSize * 0.82);
    }
  };

  const commitTextEdit = (editItem: EditedPdfItem) => {
    loadPdfFontById(editItem.fontFamily);
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    applySingleTextEditToContext(ctx, editItem);

    const selectedFont = getPdfFontById(editItem.fontFamily).css;
    ctx.font = `${editItem.isItalic ? "italic " : ""}${
      editItem.isBold ? "bold " : ""
    }${editItem.fontSize}px ${selectedFont}`;
    const measuredWidth = editItem.text
      ? ctx.measureText(editItem.text).width
      : editItem.width;
    const updatedItem: EditedPdfItem = {
      ...editItem,
      width: Math.max(editItem.width, measuredWidth),
    };

    const pageEdits =
      editedTextsMapRef.current.get(updatedItem.page) ||
      new Map<string, EditedPdfItem>();
    pageEdits.set(updatedItem.id, updatedItem);
    editedTextsMapRef.current.set(updatedItem.page, pageEdits);
    if (updatedItem.page === currentPage) {
      setCurrentPageEdits(new Map(pageEdits));
    }

    saveCurrentOverlayState();
    setActiveEditingItem(null);
  };

  const revertTextEdit = (id: string, pageNum: number) => {
    const pageEdits = editedTextsMapRef.current.get(pageNum);
    if (pageEdits) {
      pageEdits.delete(id);
    }
    if (pageNum === currentPage) {
      setCurrentPageEdits(new Map(pageEdits || []));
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

  const renderCurrentPage = async (pageToRender: number) => {
    if (!file || !pdfCanvasRef.current || !overlayCanvasRef.current) return;
    setLoading(true);
    setError(null);

    try {
      let targetBaseScale = 1.35;
      if (typeof window !== "undefined") {
        if (window.innerWidth < 640) {
          const availableWidth = Math.max(260, window.innerWidth - 48);
          targetBaseScale = Math.min(1.15, availableWidth / 612);
        } else if (window.innerWidth < 1024) {
          const availableWidth = Math.max(480, window.innerWidth - 80);
          targetBaseScale = Math.min(1.35, availableWidth / 612);
        }
      }
      const baseScale = targetBaseScale * zoomScale;
      const {
        width,
        height,
        totalPages: pages,
        textItems,
      } = await renderPdfPageToCanvas(
        file,
        pageToRender,
        pdfCanvasRef.current,
        baseScale
      );

      setTotalPages(pages);
      setExtractedTexts(textItems);
      setCurrentPageEdits(
        new Map(editedTextsMapRef.current.get(pageToRender) || [])
      );

      const overlay = overlayCanvasRef.current;
      overlay.width = width;
      overlay.height = height;

      const overlayCtx = overlay.getContext("2d");
      if (overlayCtx) {
        overlayCtx.clearRect(0, 0, width, height);

        const savedDataUrl = pageOverlaysRef.current.get(pageToRender);
        if (savedDataUrl) {
          const img = new Image();
          img.onload = () => {
            overlayCtx.drawImage(img, 0, 0);
          };
          img.src = savedDataUrl;
        } else {
          const pageEdits = editedTextsMapRef.current.get(pageToRender);
          if (pageEdits) {
            pageEdits.forEach((edit) => {
              applySingleTextEditToContext(overlayCtx, edit);
            });
          }
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to render PDF page. Please ensure file is a valid PDF.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (file) {
      renderCurrentPage(currentPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, currentPage, zoomScale]);

  useEffect(() => {
    if (!file) return;
    let resizeTimer: ReturnType<typeof setTimeout>;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, currentPage, zoomScale]);

  const saveCurrentOverlayState = () => {
    if (!overlayCanvasRef.current) return;
    const dataUrl = overlayCanvasRef.current.toDataURL("image/png");
    pageOverlaysRef.current.set(currentPage, dataUrl);
    setEditedPageCount(pageOverlaysRef.current.size);

    const history = historyStackRef.current.get(currentPage) || [];
    history.push(dataUrl);
    if (history.length > 20) history.shift();
    historyStackRef.current.set(currentPage, history);
  };

  const handleUndo = () => {
    const history = historyStackRef.current.get(currentPage) || [];
    if (history.length === 0) return;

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
        setEditedPageCount(pageOverlaysRef.current.size);
      };
      img.src = prevState;
    } else {
      pageOverlaysRef.current.delete(currentPage);
      setEditedPageCount(pageOverlaysRef.current.size);
    }
  };

  const handleClearPage = () => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    pageOverlaysRef.current.delete(currentPage);
    historyStackRef.current.delete(currentPage);
    editedTextsMapRef.current.delete(currentPage);
    setCurrentPageEdits(new Map());
    setEditedPageCount(pageOverlaysRef.current.size);
    setActiveEditingItem(null);
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setCurrentPage(1);
    pageOverlaysRef.current.clear();
    historyStackRef.current.clear();
    editedTextsMapRef.current.clear();
    setCurrentPageEdits(new Map());
    setEditedPageCount(0);
    setExtractedTexts([]);
    setActiveEditingItem(null);
    setError(null);
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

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

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!overlayCanvasRef.current) return { x: 0, y: 0 };
    const rect = overlayCanvasRef.current.getBoundingClientRect();
    const scaleX = overlayCanvasRef.current.width / rect.width;
    const scaleY = overlayCanvasRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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
      nextTextIdRef.current += 1;
      setActiveEditingItem({
        id: `new-txt-${currentPage}-${nextTextIdRef.current}`,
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
      dragSnapshotRef.current = ctx.getImageData(
        0,
        0,
        overlay.width,
        overlay.height
      );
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
          ctx.ellipse(
            centerX,
            centerY,
            Math.max(1, radiusX),
            Math.max(1, radiusY),
            0,
            0,
            2 * Math.PI
          );
          if (fillShape) ctx.fill();
          else ctx.stroke();
        } else if (activeShape === "line") {
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(coords.x, coords.y);
          ctx.stroke();
        } else if (activeShape === "arrow") {
          drawArrow(
            ctx,
            start.x,
            start.y,
            coords.x,
            coords.y,
            16,
            shapeColor,
            shapeWidth
          );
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

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    headLength = 16,
    color = "#000000",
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
        year: "numeric",
      });
      ctx.font = "bold 14px monospace";
      ctx.fillStyle = "#000000";
      ctx.fillText(today, x, y);
    } else if (
      symbol === "approved" ||
      symbol === "confidential" ||
      symbol === "draft"
    ) {
      const text = symbol.toUpperCase();
      const color =
        symbol === "approved"
          ? "#16a34a"
          : symbol === "confidential"
          ? "#dc2626"
          : "#2563eb";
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

  const handleSaveAndDownload = async () => {
    if (!file) return;
    if (activeEditingItem) {
      commitTextEdit(activeEditingItem);
    }
    setSaving(true);
    setError(null);

    try {
      const { url } = await saveEditedPdf(
        file,
        pageOverlaysRef.current,
        [],
        []
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `edited_${file.name}`;
      link.click();

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to export PDF.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ToolShell
        breadcrumbs={[
          { label: "PDF & Files", href: "/tools" },
          { label: "PDF Editor & Signer" },
        ]}
        eyebrow="PDF & FILES · IN-BROWSER PDF STUDIO"
        title="Free Online PDF Editor & Signer."
        italicTitleWord="Editor & Signer."
        description="Edit existing text, draw electronic signatures, highlight clauses, add visual overlays, and export clean watermark-free PDFs directly in your browser."
        icon={<PenTool className="w-7 h-7 text-[var(--text)]" />}
        iconBgColor="var(--art-marigold)"
        processingMode="client"
        badges={[
          { label: "No Watermark", variant: "success" },
          { label: "Direct Text & Signatures", variant: "neutral" },
        ]}
        workspace={
          <div className="space-y-5 pb-20 sm:pb-0">
            {/* Important Visual-Overlay Notice */}
            <div
              role="note"
              className="p-3.5 rounded-2xl bg-[var(--warning-soft)] border-[1.5px] border-[var(--border)] text-xs sm:text-sm text-[var(--text)] flex items-start gap-2.5"
            >
              <AlertCircle
                className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Blackout and whiteout are visual overlays. Underlying text and images remain in the exported PDF and may be recovered. Do not use these tools to securely redact sensitive information.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--border)] text-[var(--danger)] text-xs sm:text-sm font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Upload State if no file is selected */}
            {!file && (
              <div
                onDragOver={handleDragOver}
                onDragEnter={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`w-full text-center p-8 sm:p-14 rounded-[20px] transition-all duration-200 border-[1.5px] space-y-6 ${
                  isDragging
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "bg-[var(--surface)] border-[var(--border)]"
                }`}
                style={{ boxShadow: "6px 6px 0 var(--shadow-hard)" }}
              >
                <div
                  className="w-16 h-16 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] flex items-center justify-center mx-auto text-[var(--text)]"
                  style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                >
                  <Upload
                    className={`w-8 h-8 ${isDragging ? "animate-bounce" : ""}`}
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-2 max-w-md mx-auto">
                  <h2
                    className="text-2xl sm:text-3xl font-normal text-[var(--text)] tracking-tight"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {isDragging
                      ? "Drop your PDF right here!"
                      : "Upload PDF to Begin Editing"}
                  </h2>
                  <p className="text-sm text-[var(--text-2)] leading-relaxed">
                    {isDragging
                      ? "Release mouse button to immediately load and edit your document."
                      : "Drag and drop your PDF document here, or click below to browse. Runs locally in your browser memory."}
                  </p>
                </div>

                <label className="editorial-btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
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

                <div className="max-w-lg mx-auto pt-2 text-left">
                  <PrivacyNote
                    runsInBrowser={true}
                    customText="Your documents never leave your browser. All PDF rendering, text parsing, and exports run locally via PDF.js and pdf-lib."
                  />
                </div>
              </div>
            )}

            {/* Active Document Editor Workspace */}
            {file && (
              <div className="space-y-4">
                {/* Document Status & Export Header Bar */}
                <div
                  className="rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                >
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <div
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-xs text-[var(--text)] max-w-[220px]"
                      title={file.name}
                    >
                      <FileText
                        className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono font-semibold">
                        {file.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[var(--text)] font-mono bg-[var(--accent-soft)] px-2.5 py-1.5 rounded-xl border border-[var(--border-soft)]">
                      <span className="text-[var(--accent)] font-bold">
                        {editedPageCount}
                      </span>
                      <span>edits</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <label
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      title="Upload a different PDF file to edit"
                    >
                      <Upload
                        className="w-3.5 h-3.5 text-[var(--accent)]"
                        aria-hidden="true"
                      />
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

                    <button
                      type="button"
                      onClick={handleSaveAndDownload}
                      disabled={saving || !file}
                      className="editorial-btn-primary hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl disabled:opacity-40 text-xs font-semibold cursor-pointer"
                    >
                      {saving ? (
                        <RefreshCw
                          className="w-3.5 h-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{saving ? "Exporting..." : "Download PDF"}</span>
                    </button>
                  </div>
                </div>

                {/* Sticky Interactive Tool Ribbon */}
                <div className="sticky top-[74px] z-30 w-full transition-all">
                  <div
                    className="rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] overflow-visible"
                    style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
                  >
                    {/* Mobile Ribbon Toolbar (< sm) */}
                    <div className="sm:hidden px-2.5 py-2 flex items-center justify-between gap-1 w-full">
                      <div className="flex items-center gap-1.5">
                        {[
                          { id: "text", label: "Text", icon: Type },
                          { id: "sign", label: "Sign", icon: PenTool },
                          {
                            id: "highlight",
                            label: "Highlight",
                            icon: Highlighter,
                          },
                          {
                            id: "redact",
                            label: "Blackout",
                            icon: ShieldCheck,
                          },
                        ].map((tool) => {
                          const Icon = tool.icon;
                          const isActive = activeTool === tool.id;
                          return (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() =>
                                handleSelectTool(tool.id as EditorTool)
                              }
                              className={`min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${
                                isActive
                                  ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                                  : "text-[var(--text)] bg-[var(--surface-2)] border-[var(--border-soft)]"
                              }`}
                              aria-label={tool.label}
                              title={tool.label}
                            >
                              <Icon className="w-[18px] h-[18px]" />
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setIsMobileMoreOpen(!isMobileMoreOpen)}
                          className={`min-w-[42px] min-h-[42px] relative inline-flex items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${
                            [
                              "shapes",
                              "image",
                              "pen",
                              "forms",
                              "whiteout",
                            ].includes(activeTool)
                              ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                              : "text-[var(--text)] bg-[var(--surface-2)] border-[var(--border-soft)]"
                          }`}
                          aria-label="More drawing, shapes, and media tools"
                          title="More Tools"
                        >
                          <MoreHorizontal className="w-[18px] h-[18px]" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 pl-1.5 border-l border-[var(--border-soft)]">
                        <button
                          type="button"
                          onClick={handleUndo}
                          disabled={!file}
                          className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-soft)] disabled:opacity-30 cursor-pointer"
                          aria-label="Undo last action"
                          title="Undo"
                        >
                          <Undo2 className="w-[18px] h-[18px]" />
                        </button>
                        <button
                          type="button"
                          onClick={handleClearPage}
                          disabled={!file}
                          className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center p-2 rounded-xl text-[var(--danger)] bg-[var(--danger-soft)] border border-[var(--border-soft)] disabled:opacity-30 cursor-pointer"
                          aria-label="Clear page edits"
                          title="Clear Page"
                        >
                          <Trash2 className="w-[18px] h-[18px]" />
                        </button>
                      </div>
                    </div>

                    {/* Desktop Ribbon Buttons (sm:flex) */}
                    <div className="hidden sm:flex px-4 py-2.5 items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {TOOL_GROUPS.map((group, groupIdx) => (
                          <div
                            key={group.id}
                            className="flex items-center gap-1.5"
                          >
                            {groupIdx > 0 && (
                              <div
                                className="w-px h-6 bg-[var(--border-soft)] shrink-0 mx-1.5"
                                aria-hidden="true"
                              />
                            )}
                            {group.tools.map((tool) => {
                              const Icon = tool.icon;
                              const isActive = activeTool === tool.id;
                              return (
                                <div key={tool.id} className="relative group">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSelectTool(tool.id as EditorTool)
                                    }
                                    className={`inline-flex items-center justify-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                                      isActive
                                        ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                                        : "text-[var(--text-2)] bg-[var(--surface-2)] border-[var(--border-soft)] hover:text-[var(--text)] hover:border-[var(--border)]"
                                    }`}
                                    aria-label={tool.label}
                                    title={tool.label}
                                  >
                                    <Icon className="w-[18px] h-[18px]" />
                                  </button>

                                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-[70] whitespace-nowrap px-2.5 py-1 rounded-lg bg-[var(--text)] text-[var(--bg)] text-xs font-mono shadow-md">
                                    {tool.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-[var(--border-soft)]">
                        <button
                          type="button"
                          onClick={handleUndo}
                          disabled={!file}
                          className="p-2.5 rounded-xl text-[var(--text-2)] bg-[var(--surface-2)] border border-[var(--border-soft)] hover:text-[var(--text)] hover:border-[var(--border)] disabled:opacity-30 cursor-pointer"
                          aria-label="Undo last action"
                          title="Undo"
                        >
                          <Undo2 className="w-[18px] h-[18px]" />
                        </button>

                        <button
                          type="button"
                          onClick={handleClearPage}
                          disabled={!file}
                          className="p-2.5 rounded-xl text-[var(--danger)] bg-[var(--danger-soft)] border border-[var(--border-soft)] hover:border-[var(--border)] disabled:opacity-30 cursor-pointer"
                          aria-label="Clear all edits on current page"
                          title="Clear Page Edits"
                        >
                          <Trash2 className="w-[18px] h-[18px]" />
                        </button>
                      </div>
                    </div>

                    {/* Secondary Contextual Tool Options Bar */}
                    <div className="rounded-b-2xl bg-[var(--surface-2)] border-t border-[var(--border-soft)] py-2.5 px-3 sm:px-4 text-xs overflow-x-auto w-full max-w-full no-scrollbar">
                      <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
                        {/* 1. DIRECT IN-PLACE TEXT CONTROLS */}
                        {activeTool === "text" && (
                          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-[var(--text)] font-bold flex items-center gap-1.5">
                                <Type
                                  className="w-3.5 h-3.5 text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                                <span>Direct In-Place PDF Text Editor:</span>
                              </span>
                              <span className="text-xs text-[var(--text-2)] hidden lg:inline">
                                Click any detected text in the PDF to edit or erase it, or click empty space to add new text.
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--surface)] text-[var(--text)] border border-[var(--border-soft)] font-mono font-semibold">
                                {extractedTexts.length} text blocks active
                              </span>

                              <label
                                className="flex items-center gap-1.5 cursor-pointer text-[var(--text)] text-xs font-medium"
                                title="Toggle visual bounding boxes around detected PDF text"
                              >
                                <input
                                  type="checkbox"
                                  checked={showTextOutlines}
                                  onChange={(e) =>
                                    setShowTextOutlines(e.target.checked)
                                  }
                                  className="rounded accent-[var(--accent)] cursor-pointer"
                                />
                                <span>Highlight Text Boxes</span>
                              </label>
                            </div>
                          </div>
                        )}

                        {/* 2. HIGHLIGHT CONTROLS */}
                        {activeTool === "highlight" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[var(--text-2)] font-semibold text-xs">
                              Highlighter Color:
                            </span>
                            <div className="flex items-center gap-1.5">
                              {HIGHLIGHT_COLORS.map((hc) => (
                                <button
                                  key={hc.name}
                                  type="button"
                                  onClick={() => setHighlightColor(hc.value)}
                                  style={{ backgroundColor: hc.value }}
                                  className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${
                                    highlightColor === hc.value
                                      ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface-2)] border-[var(--border)] scale-110"
                                      : "border-[var(--border-soft)] hover:scale-105"
                                  }`}
                                  title={`Select ${hc.name} highlighter`}
                                  aria-label={`Select ${hc.name} highlighter`}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-2 border-l border-[var(--border-soft)] pl-3">
                              <span className="text-[var(--text-2)] font-semibold text-xs">
                                Thickness:
                              </span>
                              <input
                                type="range"
                                min={12}
                                max={36}
                                value={highlightWidth}
                                onChange={(e) =>
                                  setHighlightWidth(parseInt(e.target.value))
                                }
                                className="w-24 accent-[var(--accent)] cursor-pointer"
                                title="Adjust highlighter stroke thickness"
                              />
                              <span className="font-mono text-[var(--text)] font-bold text-xs">
                                {highlightWidth}px
                              </span>
                            </div>
                          </div>
                        )}

                        {/* 3. SIGN CONTROLS */}
                        {activeTool === "sign" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setIsSignModalOpen(true)}
                              className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                              title="Open signature modal to draw, type, or upload signature"
                            >
                              <PenTool
                                className="w-3.5 h-3.5 text-[var(--accent)]"
                                aria-hidden="true"
                              />
                              <span>
                                {savedSignatureUrl
                                  ? "Change Signature"
                                  : "Create Signature"}
                              </span>
                            </button>
                            {savedSignatureUrl && (
                              <div className="flex items-center gap-2 text-xs text-[var(--text)]">
                                <span className="px-2.5 py-0.5 rounded-full bg-[var(--success-soft)] text-[var(--success)] border border-[var(--border-soft)] font-semibold">
                                  Signature Armed
                                </span>
                                <span className="text-[var(--text-2)]">
                                  · Click anywhere on page to place
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 4. FORMS / SYMBOLS CONTROLS */}
                        {activeTool === "forms" && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[var(--text-2)] font-semibold text-xs">
                              Select Symbol:
                            </span>
                            {[
                              {
                                id: "check",
                                label: "Checkmark",
                                tip: "Stamp verification checkmark",
                              },
                              {
                                id: "cross",
                                label: "Cross",
                                tip: "Stamp rejection cross",
                              },
                              {
                                id: "radio",
                                label: "Bullet",
                                tip: "Stamp list bullet",
                              },
                              {
                                id: "date",
                                label: "Date Stamp",
                                tip: "Stamp current date",
                              },
                              {
                                id: "approved",
                                label: "APPROVED",
                                tip: "Stamp official APPROVED badge",
                              },
                              {
                                id: "confidential",
                                label: "CONFIDENTIAL",
                                tip: "Stamp bold CONFIDENTIAL badge",
                              },
                            ].map((sym) => (
                              <button
                                key={sym.id}
                                type="button"
                                onClick={() =>
                                  setActiveSymbol(sym.id as SymbolType)
                                }
                                title={sym.tip}
                                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
                                  activeSymbol === sym.id
                                    ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]"
                                    : "bg-[var(--surface)] border-[var(--border-soft)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)]"
                                }`}
                              >
                                {sym.label}
                              </button>
                            ))}
                            <span className="text-[var(--text-3)] text-xs hidden md:inline">
                              · Click document to stamp
                            </span>
                          </div>
                        )}

                        {/* 5. WHITEOUT & REDACT */}
                        {(activeTool === "whiteout" ||
                          activeTool === "redact") && (
                          <div className="flex items-center gap-2 text-xs text-[var(--text)]">
                            <div
                              className={`w-3.5 h-3.5 rounded border border-[var(--border)] shrink-0 ${
                                activeTool === "whiteout"
                                  ? "bg-[#ffffff]"
                                  : "bg-[#000000]"
                              }`}
                            />
                            <span>
                              {activeTool === "whiteout"
                                ? "Whiteout: Click and drag over text or areas to cover with clean white"
                                : "Blackout overlay: underlying text remains recoverable. Do not use this to redact sensitive information."}
                            </span>
                          </div>
                        )}

                        {/* 6. SHAPES CONTROLS */}
                        {activeTool === "shapes" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {[
                                {
                                  id: "rectangle",
                                  label: "Rectangle",
                                  tip: "Draw rectangle or square box",
                                },
                                {
                                  id: "circle",
                                  label: "Circle",
                                  tip: "Draw circle or ellipse",
                                },
                                {
                                  id: "line",
                                  label: "Line",
                                  tip: "Draw straight rule line",
                                },
                                {
                                  id: "arrow",
                                  label: "Arrow",
                                  tip: "Draw directional pointer arrow",
                                },
                              ].map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() =>
                                    setActiveShape(s.id as ShapeType)
                                  }
                                  title={s.tip}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                    activeShape === s.id
                                      ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]"
                                      : "bg-[var(--surface)] border-[var(--border-soft)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)]"
                                  }`}
                                >
                                  {s.label}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-1.5 border-l border-[var(--border-soft)] pl-2.5">
                              {COLORS.slice(0, 5).map((c) => (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() => setShapeColor(c.value)}
                                  style={{ backgroundColor: c.value }}
                                  className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                                    shapeColor === c.value
                                      ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface-2)] border-[var(--border)] scale-110"
                                      : "border-[var(--border-soft)] hover:scale-105"
                                  }`}
                                  title={c.name}
                                  aria-label={`Shape color ${c.name}`}
                                />
                              ))}
                            </div>

                            <div className="flex items-center gap-2 border-l border-[var(--border-soft)] pl-2.5">
                              <label className="flex items-center gap-1.5 cursor-pointer text-[var(--text)] font-medium">
                                <input
                                  type="checkbox"
                                  checked={fillShape}
                                  onChange={(e) =>
                                    setFillShape(e.target.checked)
                                  }
                                  className="rounded accent-[var(--accent)]"
                                />
                                <span>Fill</span>
                              </label>
                            </div>
                          </div>
                        )}

                        {/* 7. IMAGE STAMP CONTROLS */}
                        {activeTool === "image" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                              <Upload
                                className="w-3.5 h-3.5 text-[var(--accent)]"
                                aria-hidden="true"
                              />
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
                              <div className="flex items-center gap-2 text-xs text-[var(--text)]">
                                <span className="px-2.5 py-0.5 rounded-full bg-[var(--success-soft)] text-[var(--success)] border border-[var(--border-soft)] font-semibold">
                                  Stamp Armed
                                </span>
                                <span className="text-[var(--text-2)]">
                                  · Click page to place image
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 8. PEN CONTROLS */}
                        {activeTool === "pen" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[var(--text-2)] font-semibold text-xs">
                              Pen Color:
                            </span>
                            <div className="flex items-center gap-1.5">
                              {COLORS.map((c) => (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() => setPenColor(c.value)}
                                  style={{ backgroundColor: c.value }}
                                  className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                                    penColor === c.value
                                      ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface-2)] border-[var(--border)] scale-110"
                                      : "border-[var(--border-soft)] hover:scale-105"
                                  }`}
                                  title={c.name}
                                  aria-label={`Pen color ${c.name}`}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-2 border-l border-[var(--border-soft)] pl-2.5">
                              <span className="text-[var(--text-2)] font-semibold text-xs">
                                Width:
                              </span>
                              <input
                                type="range"
                                min={1}
                                max={12}
                                value={strokeWidth}
                                onChange={(e) =>
                                  setStrokeWidth(parseInt(e.target.value))
                                }
                                className="w-20 accent-[var(--accent)] cursor-pointer"
                              />
                              <span className="font-mono text-[var(--text)] font-bold text-xs">
                                {strokeWidth}px
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Page Navigation & Zoom Bar */}
                <div
                  className="flex flex-wrap items-center justify-between w-full px-4 py-2.5 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-xs font-mono gap-3"
                  style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage <= 1 || loading}
                      className="p-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] disabled:opacity-30 text-[var(--text)] cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[var(--text-2)]">
                      Page{" "}
                      <strong className="text-[var(--text)]">
                        {currentPage}
                      </strong>{" "}
                      of{" "}
                      <strong className="text-[var(--text)]">
                        {totalPages}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage(Math.min(totalPages, currentPage + 1))
                      }
                      disabled={currentPage >= totalPages || loading}
                      className="p-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] disabled:opacity-30 text-[var(--text)] cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomScale(Math.max(0.7, zoomScale - 0.15))
                      }
                      className="p-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text)] cursor-pointer"
                      title="Zoom Out"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[var(--text)] font-bold font-mono text-xs w-12 text-center">
                      {Math.round(zoomScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomScale(Math.min(1.6, zoomScale + 0.15))
                      }
                      className="p-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text)] cursor-pointer"
                      title="Zoom In"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Canvas Stack (Warm sand stage wrapping authentic white PDF paper) */}
                <div
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative w-full rounded-2xl transition-all duration-200 overflow-hidden flex flex-col border-[1.5px] ${
                    isDragging
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "bg-[var(--art-sand)] border-[var(--border)]"
                  }`}
                  style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
                >
                  {isDragging && (
                    <div className="absolute inset-0 z-50 bg-[var(--surface)]/95 border-2 border-dashed border-[var(--accent)] rounded-2xl flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                      <div
                        className="w-16 h-16 rounded-2xl bg-[var(--art-marigold)] text-[var(--text)] border-[1.5px] border-[var(--border)] flex items-center justify-center mb-3 animate-bounce"
                        style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                      >
                        <Upload className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-[var(--text)] tracking-tight">
                        Drop New PDF to Replace Document
                      </h3>
                      <p className="text-xs text-[var(--text-2)] font-mono mt-1">
                        Release mouse button to open and edit this document
                      </p>
                    </div>
                  )}

                  {/* Dedicated Viewport */}
                  <div
                    ref={scrollViewportRef}
                    id="pdf-viewport-container"
                    className="w-full max-h-[calc(100vh-14rem)] min-h-[420px] overflow-y-auto overflow-x-auto p-3 sm:p-6 flex justify-center items-start scroll-smooth"
                    style={{ scrollbarGutter: "stable" }}
                  >
                    {/* Authentic White PDF Page Sheet */}
                    <div
                      className="relative rounded-lg overflow-hidden border-[1.5px] border-[var(--border)] bg-[#ffffff] text-[#17140F] shrink-0 max-w-full my-auto"
                      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                    >
                      {loading && (
                        <div className="absolute inset-0 z-30 bg-[var(--surface)]/90 flex flex-col items-center justify-center text-center p-4">
                          <RefreshCw className="w-8 h-8 text-[var(--accent)] animate-spin mb-2" />
                          <span className="text-xs text-[var(--text)] font-mono font-semibold">
                            Rendering Page {currentPage}...
                          </span>
                        </div>
                      )}

                      <canvas ref={pdfCanvasRef} className="block" />

                      <canvas
                        ref={overlayCanvasRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        className="absolute inset-0 z-20 cursor-crosshair"
                        style={{
                          touchAction:
                            activeTool === "pen" || activeTool === "highlight"
                              ? "none"
                              : "pan-x pan-y",
                        }}
                      />

                      {/* Interactive Text Detection Layer */}
                      {activeTool === "text" && (
                        <div className="absolute inset-0 z-25 pointer-events-none">
                          {extractedTexts.map((item) => {
                            const existingEdit = currentPageEdits.get(item.id);
                            const isCurrentActive =
                              activeEditingItem?.id === item.id;

                            if (isCurrentActive) return null;

                            return (
                              <div
                                key={item.id}
                                onClick={(e) => {
                                  e.stopPropagation();

                                  const targetFont = existingEdit
                                    ? existingEdit.fontFamily
                                    : item.fontFamily;
                                  loadPdfFontById(targetFont);

                                  setActiveEditingItem({
                                    id: item.id,
                                    page: currentPage,
                                    originalText: item.str,
                                    text: existingEdit
                                      ? existingEdit.text
                                      : item.str,
                                    x: item.x,
                                    y: item.y,
                                    width: existingEdit
                                      ? existingEdit.width
                                      : item.width,
                                    height: item.height,
                                    fontSize: existingEdit
                                      ? existingEdit.fontSize
                                      : item.fontSize,
                                    fontFamily: targetFont,
                                    textColor: existingEdit
                                      ? existingEdit.textColor
                                      : "#000000",
                                    bgColor: existingEdit
                                      ? existingEdit.bgColor
                                      : "#ffffff",
                                    isBold: existingEdit
                                      ? existingEdit.isBold
                                      : false,
                                    isItalic: existingEdit
                                      ? existingEdit.isItalic
                                      : false,
                                    isDeleted: existingEdit
                                      ? existingEdit.isDeleted
                                      : false,
                                    isNew: false,
                                  });
                                }}
                                style={{
                                  position: "absolute",
                                  left: `${item.x}px`,
                                  top: `${item.y}px`,
                                  width: `${
                                    existingEdit
                                      ? existingEdit.width
                                      : item.width
                                  }px`,
                                  height: `${item.height}px`,
                                }}
                                className={`pointer-events-auto cursor-text transition-all group ${
                                  showTextOutlines
                                    ? "border border-dashed border-[var(--accent)]/60 bg-[var(--accent)]/5 hover:border-[var(--accent)] hover:bg-[var(--accent)]/15 rounded"
                                    : "border border-transparent hover:border-dashed hover:border-[var(--accent)]/70 hover:bg-[var(--accent)]/10 rounded"
                                }`}
                                title={`Click to edit: "${
                                  existingEdit ? existingEdit.text : item.str
                                }"`}
                              >
                                <span className="hidden group-hover:flex items-center gap-1 absolute -top-6 left-0 bg-[var(--accent)] text-[var(--accent-text-on)] text-xs font-semibold px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none z-30">
                                  Edit Text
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
                          <div
                            className="fixed bottom-20 inset-x-3 sm:absolute sm:bottom-full sm:inset-x-auto sm:left-0 mb-2 bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-[var(--text)] rounded-2xl p-1.5 flex items-center gap-1.5 z-50 whitespace-nowrap text-xs overflow-x-auto max-w-[calc(100vw-24px)] no-scrollbar"
                            style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                          >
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
                            <div className="flex items-center gap-1 bg-[var(--surface-2)] rounded-lg px-1.5 py-1 border border-[var(--border-soft)]">
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveEditingItem({
                                    ...activeEditingItem,
                                    fontSize: Math.max(
                                      8,
                                      activeEditingItem.fontSize - 1
                                    ),
                                  })
                                }
                                className="text-[var(--text-2)] hover:text-[var(--text)] px-1 font-bold text-xs cursor-pointer"
                                aria-label="Decrease font size"
                              >
                                -
                              </button>
                              <span className="font-mono text-[var(--text)] font-semibold text-xs w-9 text-center">
                                {activeEditingItem.fontSize}px
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveEditingItem({
                                    ...activeEditingItem,
                                    fontSize: Math.min(
                                      72,
                                      activeEditingItem.fontSize + 1
                                    ),
                                  })
                                }
                                className="text-[var(--text-2)] hover:text-[var(--text)] px-1 font-bold text-xs cursor-pointer"
                                aria-label="Increase font size"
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
                              className={`px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer ${
                                activeEditingItem.isBold
                                  ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)]"
                                  : "text-[var(--text-2)] hover:text-[var(--text)] bg-[var(--surface-2)] border-[var(--border-soft)]"
                              }`}
                              aria-label="Bold"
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
                              className={`px-2.5 py-1 rounded-lg italic border transition-colors cursor-pointer ${
                                activeEditingItem.isItalic
                                  ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)]"
                                  : "text-[var(--text-2)] hover:text-[var(--text)] bg-[var(--surface-2)] border-[var(--border-soft)]"
                              }`}
                              aria-label="Italic"
                            >
                              I
                            </button>

                            {/* Text Color Swatches */}
                            <div className="flex items-center gap-1 border-l border-[var(--border-soft)] pl-1.5">
                              {COLORS.map((c) => (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() =>
                                    setActiveEditingItem({
                                      ...activeEditingItem,
                                      textColor: c.value,
                                    })
                                  }
                                  style={{ backgroundColor: c.value }}
                                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                                    activeEditingItem.textColor === c.value
                                      ? "ring-2 ring-[var(--accent)] border-[var(--border)] scale-110"
                                      : "border-[var(--border-soft)]"
                                  }`}
                                  title={c.name}
                                  aria-label={`Text color ${c.name}`}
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
                              className="px-2.5 py-1 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--border-soft)] hover:border-[var(--border)] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                              title="Cover and erase this text from the PDF"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span className="hidden sm:inline">Erase</span>
                            </button>

                            {/* Revert Button */}
                            {!activeEditingItem.isNew && (
                              <button
                                type="button"
                                onClick={() =>
                                  revertTextEdit(
                                    activeEditingItem.id,
                                    activeEditingItem.page
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] border border-[var(--border-soft)] text-xs font-semibold cursor-pointer"
                                title="Revert back to original PDF text"
                              >
                                Revert
                              </button>
                            )}

                            {/* Done Button */}
                            <button
                              type="button"
                              onClick={() => commitTextEdit(activeEditingItem)}
                              className="editorial-btn-primary px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Done</span>
                            </button>

                            {/* Cancel */}
                            <button
                              type="button"
                              onClick={() => setActiveEditingItem(null)}
                              className="p-1 text-[var(--text-2)] hover:text-[var(--text)] rounded cursor-pointer"
                              aria-label="Cancel text edit"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Inline Editable Input Field sitting on PDF page */}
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
                                (e.currentTarget.parentElement?.contains(
                                  e.relatedTarget as Node
                                ) ||
                                  (e.relatedTarget as HTMLElement).closest(
                                    ".font-picker-container"
                                  ))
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
                              width: `${Math.max(
                                activeEditingItem.width + 30,
                                160
                              )}px`,
                              height: `${Math.max(
                                activeEditingItem.height + 6,
                                30
                              )}px`,
                              fontSize: `${activeEditingItem.fontSize}px`,
                              fontFamily: getPdfFontById(
                                activeEditingItem.fontFamily
                              ).css,
                              color: activeEditingItem.textColor,
                              fontWeight: activeEditingItem.isBold
                                ? "bold"
                                : "normal",
                              fontStyle: activeEditingItem.isItalic
                                ? "italic"
                                : "normal",
                              backgroundColor:
                                activeEditingItem.bgColor || "#ffffff",
                            }}
                            className="border-2 border-[var(--accent)] rounded px-1.5 outline-none text-left"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <PrivacyNote
                  runsInBrowser={true}
                  customText="Pure client-side canvas — changes are held in browser memory per page until you export."
                />
              </div>
            )}
          </div>
        }
        whyUseTitle="Instant, Private, In-Browser Document Editing"
        whyUseIntro="ToolOut provides a fast and secure way to edit PDF online free without installing heavy desktop software, registering an account, or exposing sensitive files to remote servers."
        whyUseFeatures={[
          {
            title: "Client-Side Privacy",
            description:
              "Your documents never leave your browser. All PDF rendering, text parsing, and exports run locally in memory via JavaScript and WebAssembly.",
          },
          {
            title: "Zero Sign-Up & No Watermark",
            description:
              "No email registration, no subscriptions, and no trial countdowns. Export clean, watermark-free PDFs ready for professional presentation.",
          },
          {
            title: "Sign, Cover & Annotate",
            description:
              "Draw digital signatures, add visual blackout overlays, whiteout outdated terms, add stamps, or edit existing text lines in-place.",
          },
        ]}
        idealWorkflowsTitle="How to Edit Your PDF Online in 3 Simple Steps"
        workflowsTone="sage"
        idealWorkflows={[
          {
            title: "01. Open Your Document",
            description:
              "Drag and drop your PDF file into the editor workspace or select it from your device storage. It renders immediately with zero upload wait time.",
          },
          {
            title: "02. Make Your Adjustments",
            description:
              "Click detected text blocks to update wording, draw or type a signature, highlight clauses, add visual overlays, or insert image stamps.",
          },
          {
            title: "03. Export & Download",
            description:
              "Click Download PDF to save your modified document instantly to your local disk with no email gates, paywalls, or watermarks.",
          },
        ]}
        faqs={[
          {
            question:
              "How can I edit a PDF online for free without signing up?",
            answer:
              "With ToolOut, you simply open the page, drag your file into the workspace, make your edits, and download the finished file immediately. There is no account creation, paywall, or email verification.",
          },
          {
            question:
              "Can I edit existing text in a PDF file directly in my browser?",
            answer:
              "Yes. ToolOut includes direct in-place text editing allowing you to click detected text blocks to modify, correct, or restyle copy directly. You can also overlay new text, whiteout outdated sections, and add annotations without reformatting the layout.",
          },
          {
            question: "Is it safe to edit confidential PDFs with ToolOut?",
            answer:
              "ToolOut operates on a strict zero-server architecture. Your document is processed within your web browser's local sandbox memory without uploading files to external servers. Browser processing alone does not establish regulatory compliance.",
          },
          {
            question:
              "How do I add a signature to a PDF without paying for software?",
            answer:
              "Select the Sign tool in our editor toolbar. You can draw your signature using your mouse or touchscreen, type a styled signature, or upload a signature image file. Click anywhere on your document to place it and export immediately.",
          },
          {
            question:
              "Why do online PDF editors add watermarks or require an email?",
            answer:
              "Commercial services run server farms to render PDFs in the cloud and restrict free exports. ToolOut delegates document processing directly to your browser's WebAssembly engine, keeping the tool free with zero watermarks.",
          },
        ]}
        relatedToolIds={["pdf-suite", "resume-builder", "invoice-generator"]}
        disclaimer="PDF rendering and editing run in your browser. Review the exported document before sharing it. Local processing does not establish GDPR, HIPAA, or NDA compliance; assess your own requirements and device security."
      />

      {/* MOBILE MORE TOOLS BOTTOM DRAWER */}
      {isMobileMoreOpen && (
        <div className="fixed inset-0 z-50 sm:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-[var(--text)]/50 transition-opacity"
            onClick={() => setIsMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div
            className="relative z-10 w-full rounded-t-3xl bg-[var(--surface)] border-t-[1.5px] border-[var(--border)] p-5 max-h-[85vh] flex flex-col text-[var(--text)]"
            style={{ boxShadow: "0 -6px 0 var(--shadow-hard)" }}
          >
            <div className="w-12 h-1.5 bg-[var(--border-soft)] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                <h3 className="text-sm font-bold text-[var(--text)] m-0">
                  All PDF Tools &amp; Actions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMoreOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
                aria-label="Close tools drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[60vh] py-3 space-y-4 no-scrollbar">
              <div>
                <p className="text-xs font-mono text-[var(--accent)] uppercase tracking-wider mb-2 font-bold">
                  Drawing, Shapes &amp; Media
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: "shapes",
                      label: "Geometric Shapes",
                      desc: "Rectangles, circles, arrows",
                      icon: Circle,
                    },
                    {
                      id: "image",
                      label: "Stamp Image",
                      desc: "Upload & stamp image",
                      icon: ImageIcon,
                    },
                    {
                      id: "pen",
                      label: "Freehand Pen",
                      desc: "Draw & sketch freehand",
                      icon: Stamp,
                    },
                    {
                      id: "forms",
                      label: "Check & Symbols",
                      desc: "Checkmarks, crosses, dates",
                      icon: CheckSquare,
                    },
                    {
                      id: "whiteout",
                      label: "Whiteout Erase",
                      desc: "Cover areas with white",
                      icon: Square,
                    },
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
                        className={`flex items-start gap-2.5 p-3 rounded-2xl border-[1.5px] text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] font-bold"
                            : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text)]"
                        }`}
                      >
                        <div className="p-2 rounded-xl shrink-0 bg-[var(--surface)] text-[var(--text)] border border-[var(--border-soft)]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{t.label}</p>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              isActive
                                ? "opacity-90"
                                : "text-[var(--text-2)]"
                            }`}
                          >
                            {t.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-mono text-[var(--text-2)] uppercase tracking-wider mb-2 font-bold">
                  Core Annotation Tools
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: "text",
                      label: "Direct Text Edit",
                      desc: "Edit or add PDF text",
                      icon: Type,
                    },
                    {
                      id: "sign",
                      label: "Digital Signature",
                      desc: "Sign or draw signature",
                      icon: PenTool,
                    },
                    {
                      id: "highlight",
                      label: "Highlighter",
                      desc: "Highlight text sections",
                      icon: Highlighter,
                    },
                    {
                      id: "redact",
                      label: "Blackout Overlay",
                      desc: "Visually cover an area",
                      icon: ShieldCheck,
                    },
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
                        className={`flex items-start gap-2.5 p-3 rounded-2xl border-[1.5px] text-left transition-all cursor-pointer ${
                          isActive
                            ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] font-bold"
                            : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text)]"
                        }`}
                      >
                        <div className="p-2 rounded-xl shrink-0 bg-[var(--surface)] text-[var(--text)] border border-[var(--border-soft)]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{t.label}</p>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              isActive
                                ? "opacity-90"
                                : "text-[var(--text-2)]"
                            }`}
                          >
                            {t.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-soft)] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleUndo();
                    setIsMobileMoreOpen(false);
                  }}
                  disabled={!file}
                  className="editorial-btn-secondary flex-1 min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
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
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--border)] text-[var(--danger)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear Page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL SIGNATURE CREATION MODAL */}
      {isSignModalOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--text)]/55 flex items-center justify-center p-4">
          <div
            className="max-w-md w-full rounded-[20px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] p-6 space-y-5 text-[var(--text)]"
            style={{ boxShadow: "6px 6px 0 var(--shadow-hard)" }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
              <h3 className="text-base font-bold text-[var(--text)] flex items-center gap-2 m-0">
                <PenTool className="w-4 h-4 text-[var(--accent)]" />
                <span>Create Digital Signature</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsSignModalOpen(false)}
                className="text-[var(--text-2)] hover:text-[var(--text)] p-1 rounded-lg cursor-pointer"
                aria-label="Close signature modal"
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
                  type="button"
                  onClick={() =>
                    setSignMode(m.id as "draw" | "type" | "upload")
                  }
                  className={`py-2 rounded-xl text-xs font-semibold border-[1.5px] transition-all cursor-pointer ${
                    signMode === m.id
                      ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                      : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* TAB 1: DRAW SIGNATURE (authentic white signature paper surface) */}
            {signMode === "draw" && (
              <div className="space-y-3">
                <div className="relative rounded-2xl bg-[#ffffff] border-[1.5px] border-[var(--border)] p-2 overflow-hidden">
                  <canvas
                    ref={signPadRef}
                    width={360}
                    height={140}
                    onMouseDown={handleSignPadMouseDown}
                    onMouseMove={handleSignPadMouseMove}
                    onMouseUp={handleSignPadMouseUp}
                    className="w-full h-36 bg-[#ffffff] cursor-crosshair touch-none"
                  />
                  <button
                    type="button"
                    onClick={clearSignPad}
                    className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] text-xs text-[var(--text)] font-mono cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <p className="text-xs text-[var(--text-2)] text-center">
                  Draw your signature above using mouse or touch
                </p>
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] text-sm focus:outline-none"
                />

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
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-all cursor-pointer whitespace-nowrap ${
                        signFont === sf.id
                          ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] font-bold"
                          : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)]"
                      }`}
                      style={{ fontFamily: getPdfFontById(sf.id).css }}
                    >
                      {sf.name}
                    </button>
                  ))}
                </div>

                {/* Authentic white signature preview card */}
                <div className="h-28 rounded-2xl bg-[#ffffff] border-[1.5px] border-[var(--border)] flex items-center justify-center p-4">
                  <span
                    className="text-3xl text-[#17140F]"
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
                <label className="border-2 border-dashed border-[var(--border-soft)] hover:border-[var(--border)] bg-[var(--surface-2)] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                  <Upload className="w-8 h-8 text-[var(--accent)] mb-2" />
                  <span className="text-xs font-semibold text-[var(--text)] mb-1">
                    Upload Signature Photo
                  </span>
                  <span className="text-xs text-[var(--text-3)] font-mono">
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
                type="button"
                onClick={() => setIsSignModalOpen(false)}
                className="editorial-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveSignature}
                className="editorial-btn-primary px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Use Signature
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FIXED MOBILE BOTTOM ACTION BAR */}
      {file && (
        <div
          className="fixed bottom-3 inset-x-3 z-40 sm:hidden flex items-center justify-between gap-2 p-2 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
          style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
        >
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1 || loading}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-soft)] disabled:opacity-30 cursor-pointer"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-xs font-mono text-[var(--text)] shrink-0">
              <strong>{currentPage}</strong>/{totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setCurrentPage(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage >= totalPages || loading}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-soft)] disabled:opacity-30 cursor-pointer"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <label
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)] border border-[var(--border-soft)] cursor-pointer shrink-0"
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

          <button
            type="button"
            onClick={handleSaveAndDownload}
            disabled={saving || !file}
            className="editorial-btn-primary flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{saving ? "Exporting..." : "Download PDF"}</span>
          </button>
        </div>
      )}
    </>
  );
}
