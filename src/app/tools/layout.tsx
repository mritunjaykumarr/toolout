import TurnstileGate from "@/components/TurnstileGate";
import ToolWorkspaceNav from "@/components/ToolWorkspaceNav";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tool-product-shell">
      <TurnstileGate />
      <ToolWorkspaceNav />
      {children}
    </div>
  );
}
