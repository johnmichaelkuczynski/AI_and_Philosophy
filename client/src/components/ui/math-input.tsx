import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calculator, X } from "lucide-react";
import { renderMathInElement } from "@/lib/math-renderer";
import MathPalette from "./math-palette";

// Type definition for MathfieldElement
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': any;
    }
  }
}

interface MathfieldElement extends HTMLElement {
  value: string;
  setOptions: (options: any) => void;
}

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
  placeholder = "Type your message or click the math button for mathematical notation...",
  className = "",
  showPreview = true
}: MathInputProps) {
  const [showMathKeyboard, setShowMathKeyboard] = useState(false);
  const [mathValue, setMathValue] = useState("");
  const mathfieldRef = useRef<MathfieldElement | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize MathLive when math keyboard is shown
    if (showMathKeyboard && !mathfieldRef.current) {
      import('mathlive').then((mathlive) => {
        const mathfield = document.createElement('math-field') as any;
        mathfield.style.width = '100%';
        mathfield.style.minHeight = '60px';
        mathfield.style.border = '1px solid #d1d5db';
        mathfield.style.borderRadius = '6px';
        mathfield.style.padding = '8px';
        mathfield.style.fontSize = '16px';
        
        // Basic math keyboard configuration
        mathfield.addEventListener('input', (e: any) => {
          setMathValue(e.target.value);
        });

        mathfieldRef.current = mathfield;
        const container = document.getElementById('math-input-container');
        if (container) {
          container.appendChild(mathfield);
        }
      });
    }

    return () => {
      if (mathfieldRef.current && mathfieldRef.current.parentNode) {
        mathfieldRef.current.parentNode.removeChild(mathfieldRef.current);
        mathfieldRef.current = null;
      }
    };
  }, [showMathKeyboard]);

  useEffect(() => {
    if (showPreview && previewRef.current && mathValue) {
      renderMathInElement(previewRef.current);
    }
  }, [mathValue, showPreview]);

  const insertMath = () => {
    if (mathValue.trim()) {
      const newValue = value + (value ? ' ' : '') + '$' + mathValue + '$';
      onChange(newValue);
      setMathValue("");
      setShowMathKeyboard(false);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="relative">
        <textarea
          value={value}
          onChange={handleTextareaChange}
          placeholder={placeholder}
          className="w-full min-h-[80px] p-3 pr-12 border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          rows={3}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-8 w-8 p-0"
          onClick={() => setShowMathKeyboard(!showMathKeyboard)}
          title="Math keyboard"
        >
          <Calculator className="h-4 w-4" />
        </Button>
      </div>

      {showMathKeyboard && (
        <div className="border border-gray-300 rounded-lg p-4 bg-white dark:bg-gray-800 dark:border-gray-600">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium">Math Input</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setShowMathKeyboard(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="space-y-3">
            <div>
              <div id="math-input-container" className="mb-2"></div>
              <input
                type="text"
                value={mathValue}
                onChange={(e) => setMathValue(e.target.value)}
                placeholder="Enter LaTeX notation (e.g., \\frac{1}{2}, x^2, \\sqrt{x})"
                className="w-full p-2 border border-gray-300 rounded text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            
            <div className="max-h-60 overflow-y-auto">
              <MathPalette onInsert={(latex) => setMathValue(prev => prev + latex)} />
            </div>
            
            {showPreview && mathValue && (
              <div>
                <h4 className="text-xs font-medium mb-1">Preview:</h4>
                <div 
                  ref={previewRef}
                  className="p-2 bg-gray-50 rounded border text-center dark:bg-gray-700"
                >
                  ${mathValue}$
                </div>
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={insertMath}
              disabled={!mathValue.trim()}
              className="flex-1"
            >
              Insert Math
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMathValue("")}
              disabled={!mathValue.trim()}
            >
              Clear
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}