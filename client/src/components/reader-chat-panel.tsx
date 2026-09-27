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
          {!maximized && <details className="text-xs">
            <summary className="cursor-pointer">Chat size</summary>
            <label className="flex items-center gap-2 py-1">Width
              <input aria-label="Chat width" type="range" min="180" max={window.innerWidth} value={width} onChange={e => setWidth(Number(e.target.value))} />
            </label>
            <label className="flex items-center gap-2 py-1">Height
              <input aria-label="Chat height" type="range" min="180" max={window.innerHeight} value={height} onChange={e => setHeight(Number(e.target.value))} />
            </label>
          </details>}
        </div>
        <div className="flex-1 min-h-0 overflow-auto">{children}</div>
        {!maximized && <div className="flex shrink-0 items-center gap-2 border-t text-xs text-muted-foreground">
          <button type="button" aria-label="Resize chat: drag to change width and height, or use arrow keys"
            className="touch-none cursor-sw-resize px-3 py-2 font-bold hover:bg-muted focus:ring-2 focus:ring-primary"
            onPointerDown={e => {
              const bounds = e.currentTarget.closest("section")!.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag({ x: e.clientX, y: e.clientY, width: bounds.width, height: bounds.height });
            }}
            onPointerMove={e => {
              if (!drag) return;
              setWidth(Math.min(window.innerWidth, Math.max(180, drag.width + drag.x - e.clientX)));
              setHeight(Math.min(window.innerHeight, Math.max(180, drag.height + e.clientY - drag.y)));
            }}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={e => {
              if (!e.key.startsWith("Arrow")) return;
              e.preventDefault();
              if (e.key === "ArrowLeft") setWidth(Math.min(window.innerWidth, width + 20));
              if (e.key === "ArrowRight") setWidth(Math.max(180, width - 20));
              if (e.key === "ArrowDown") setHeight(Math.min(window.innerHeight, height + 20));
              if (e.key === "ArrowUp") setHeight(Math.max(180, height - 20));
            }}>↙</button>
          <span>Drag corner to resize</span>
        </div>}
      </div>
    </section>
  );
}