import TurnstileGate from "@/components/TurnstileGate";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tool-product-shell">
      <TurnstileGate />
      {children}
    </div>
  );
}

