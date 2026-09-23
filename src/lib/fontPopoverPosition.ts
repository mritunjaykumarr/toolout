export type FontPopoverViewport = { width: number; height: number; offsetTop?: number; offsetLeft?: number };

/** Keep a portaled font menu inside the visible viewport, including a mobile keyboard. */
export function fontPopoverPosition(anchor: { left: number; top: number; bottom: number }, viewport: FontPopoverViewport) {
  const { width, height, offsetTop = 0, offsetLeft = 0 } = viewport;
  const mobile = width < 640;
  const margin = mobile ? 8 : 12;
  const panelWidth = mobile ? width - margin * 2 : Math.min(380, width - margin * 2);
  const panelHeight = Math.min(mobile ? height - margin * 2 : 420, height - margin * 2);
  const bottomEdge = offsetTop + height - margin;
  const below = anchor.bottom + 8;
  const preferredTop = below + panelHeight <= bottomEdge ? below : anchor.top - panelHeight - 8;
  return {
    position: "fixed" as const,
    left: mobile ? offsetLeft + margin : Math.max(offsetLeft + margin, Math.min(anchor.left, offsetLeft + width - panelWidth - margin)),
    top: mobile ? offsetTop + margin : Math.max(offsetTop + margin, Math.min(preferredTop, bottomEdge - panelHeight)),
    width: panelWidth,
    maxHeight: panelHeight,
    zIndex: 1001,
  };
}
