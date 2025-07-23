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
          className="fixed z-[9999] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl"
          style={{ 
            position: 'fixed',
            top: '120px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '600px',
            height: '600px',
            overflow: 'visible',
            zIndex: 9999
          }}
        >
          <MathPalette onInsert={handleInsert} onClose={() => setShowPalette(false)} />
        </div>
      )}
    </div>
  );
}