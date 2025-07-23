import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calculator } from "lucide-react";
import { cn } from "@/lib/utils";
import { renderMathString } from "@/lib/math-renderer";
import MathPalette from "./math-palette";

interface MathInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  showPreview?: boolean;
}

export default function MathInput({ 
  value, 
  onChange, 
  placeholder = "Type your message or click the calculator icon for math notation...",
  className = "",
  showPreview = true
}: MathInputProps) {
  const [showPalette, setShowPalette] = useState(false);
  const [palettePosition, setPalettePosition] = useState({ x: 100, y: 100 });
  const [paletteSize, setPaletteSize] = useState({ width: 500, height: 400 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleInsert = (latex: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const beforeCursor = value.substring(0, start);
    const afterCursor = value.substring(end);
    
    // Wrap the LaTeX in $ delimiters for inline math
    const mathNotation = `$${latex}$`;
    const newValue = beforeCursor + mathNotation + afterCursor;
    
    onChange(newValue);
    
    // Set cursor position after the inserted math
    setTimeout(() => {
      const newPosition = start + mathNotation.length;
      textarea.setSelectionRange(newPosition, newPosition);
      textarea.focus();
    }, 0);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - palettePosition.x,
      y: e.clientY - palettePosition.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPalettePosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  const handleResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    
    const rect = e.currentTarget.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = paletteSize.width;
    const startHeight = paletteSize.height;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(300, startWidth + (moveEvent.clientX - startX));
      const newHeight = Math.max(200, startHeight + (moveEvent.clientY - startY));
      setPaletteSize({ width: newWidth, height: newHeight });
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  // Create a hybrid display that shows both text and rendered math
  const createHybridDisplay = () => {
    if (!showPreview || !value) return null;

    // Split the content by $ delimiters to separate text and math
    const parts = value.split(/(\$[^$]+\$)/g);
    
    return (
      <div className="mt-2 p-3 bg-muted rounded border w-full">
        <div className="text-xs text-muted-foreground mb-2">Preview:</div>
        <div 
          className="text-sm min-h-[1.5rem] leading-relaxed"
          style={{
            wordBreak: 'break-all',
            overflowWrap: 'break-word',
            whiteSpace: 'pre-wrap',
            width: '100%',
            boxSizing: 'border-box',
            maxHeight: '120px',
            overflowY: 'auto',
            overflowX: 'hidden'
          }}
        >
          {parts.map((part, index) => {
            if (part.startsWith('$') && part.endsWith('$')) {
              // This is a math expression
              return (
                <span 
                  key={index}
                  className="inline-block bg-blue-50 dark:bg-blue-900/20 px-1 py-0.5 rounded mx-0.5 align-middle max-w-full"
                  style={{ overflow: 'hidden' }}
                  dangerouslySetInnerHTML={{ __html: renderMathString(part) }}
                />
              );
            } else {
              // This is regular text - force aggressive word breaking
              return part ? (
                <span 
                  key={index}
                  style={{ 
                    wordBreak: 'break-all',
                    overflowWrap: 'break-word',
                    display: 'inline',
                    width: '100%'
                  }}
                >
                  {part}
                </span>
              ) : null;
            }
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      <div className="relative">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn("pr-10", className)}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowPalette(!showPalette)}
          className="absolute top-2 right-2 h-6 w-6 p-0"
          title="Open math keyboard"
        >
          <Calculator className="h-4 w-4" />
        </Button>
      </div>
      
      {createHybridDisplay()}
      
      {showPalette && (
        <div 
          className="fixed bg-white dark:bg-gray-800 border-2 border-blue-500 rounded-lg shadow-2xl select-none"
          style={{ 
            position: 'fixed',
            left: palettePosition.x,
            top: palettePosition.y,
            width: paletteSize.width,
            height: paletteSize.height,
            zIndex: 99999,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* Header for dragging */}
          <div className="bg-blue-500 text-white px-3 py-2 rounded-t-lg flex justify-between items-center cursor-grab">
            <span className="text-sm font-medium">Math Symbols</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPalette(false)}
              className="h-6 w-6 p-0 text-white hover:bg-blue-600"
            >
              ×
            </Button>
          </div>
          
          {/* Scrollable content area */}
          <div style={{ 
            height: paletteSize.height - 40, 
            overflow: 'auto',
            cursor: 'default'
          }} 
          onMouseDown={(e) => e.stopPropagation()}>
            <MathPalette onInsert={handleInsert} onClose={() => setShowPalette(false)} />
          </div>
          
          {/* Resize handle */}
          <div 
            className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize"
            style={{ 
              clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)'
            }}
            onMouseDown={handleResize}
          />
        </div>
      )}
    </div>
  );
}