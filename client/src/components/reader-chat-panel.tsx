import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useReaderPreference } from "@/hooks/use-reader-preference";

export default function ReaderChatPanel({ open, onMinimize, children }: {
  open: boolean; onMinimize: () => void; children: ReactNode;
}) {
  const [width, setWidth] = useReaderPreference("reader-chat-width", 360);
  const [height, setHeight] = useReaderPreference("reader-chat-height", 560);
  const [maximized, setMaximized] = useState(false);
  const [drag, setDrag] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  return (
    <section id="reader-chat" hidden={!open}
      aria-label="Resizable chat panel"
      className={maximized ? "fixed inset-0 z-[60] bg-card" : "relative shrink-0 bg-card border-l max-w-full md:max-w-[calc(100vw-192px)]"}
      style={maximized ? undefined : { width: Math.max(180, width), height: Math.max(180, height) }}>
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b bg-muted p-2">
          <Button size="sm" variant="outline" onClick={onMinimize}>Minimize chat</Button>
          <Button size="sm" variant="outline" onClick={() => setMaximized(!maximized)}>
            {maximized ? "Restore size" : "Full screen"}
          </Button>
        </div>
        <div className="flex-1 min-h-0 overflow-auto">{children}</div>
        {!maximized && (["width", "height", "both"] as const).map(axis => (
          <div key={axis} role="separator" tabIndex={0}
            aria-label={`Resize chat ${axis === "both" ? "width and height" : axis}`}
            aria-orientation={axis === "height" ? "horizontal" : "vertical"}
            title="Drag to resize"
            className={`absolute z-20 touch-none hover:bg-primary/20 focus:bg-primary/20 focus:outline-none ${
              axis === "width" ? "left-0 inset-y-0 w-2 cursor-col-resize" :
              axis === "height" ? "bottom-0 inset-x-0 h-2 cursor-row-resize border-b" :
              "bottom-0 left-0 h-4 w-4 cursor-sw-resize border-b-2 border-l-2 border-muted-foreground/50"
            }`}
            onPointerDown={e => {
              const bounds = e.currentTarget.closest("section")!.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag({ x: e.clientX, y: e.clientY, width: bounds.width, height: bounds.height });
            }}
            onPointerMove={e => {
              if (!drag) return;
              if (axis !== "height") setWidth(Math.min(window.innerWidth, Math.max(180, drag.width + drag.x - e.clientX)));
              if (axis !== "width") setHeight(Math.min(window.innerHeight, Math.max(180, drag.height + e.clientY - drag.y)));
            }}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
            onLostPointerCapture={() => setDrag(null)}
            onKeyDown={e => {
              if (!e.key.startsWith("Arrow")) return;
              e.preventDefault();
              if (axis !== "height" && e.key === "ArrowLeft") setWidth(Math.min(window.innerWidth, width + 20));
              if (axis !== "height" && e.key === "ArrowRight") setWidth(Math.max(180, width - 20));
              if (axis !== "width" && e.key === "ArrowDown") setHeight(Math.min(window.innerHeight, height + 20));
              if (axis !== "width" && e.key === "ArrowUp") setHeight(Math.max(180, height - 20));
            }} />
        ))}
      </div>
    </section>
  );
}