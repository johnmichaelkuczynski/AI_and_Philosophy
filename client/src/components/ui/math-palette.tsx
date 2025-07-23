import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface MathPaletteProps {
  onInsert: (latex: string) => void;
  onClose?: () => void;
}

export default function MathPalette({ onInsert, onClose }: MathPaletteProps) {
  const mathSymbols = [
    // Basic operations
    { latex: '\\frac{a}{b}', display: 'Fraction', category: 'basic' },
    { latex: 'x^{2}', display: 'Superscript', category: 'basic' },
    { latex: 'x_{1}', display: 'Subscript', category: 'basic' },
    { latex: '\\sqrt{x}', display: 'Square root', category: 'basic' },
    { latex: '\\sqrt[n]{x}', display: 'Nth root', category: 'basic' },
    
    // Calculus
    { latex: '\\sum_{i=1}^{n}', display: 'Summation', category: 'calculus' },
    { latex: '\\int_{a}^{b}', display: 'Integral', category: 'calculus' },
    { latex: '\\lim_{x \\to \\infty}', display: 'Limit', category: 'calculus' },
    { latex: '\\frac{d}{dx}', display: 'Derivative', category: 'calculus' },
    
    // Greek letters
    { latex: '\\alpha', display: 'α', category: 'greek' },
    { latex: '\\beta', display: 'β', category: 'greek' },
    { latex: '\\gamma', display: 'γ', category: 'greek' },
    { latex: '\\delta', display: 'δ', category: 'greek' },
    { latex: '\\pi', display: 'π', category: 'greek' },
    { latex: '\\theta', display: 'θ', category: 'greek' },
    { latex: '\\lambda', display: 'λ', category: 'greek' },
    { latex: '\\mu', display: 'μ', category: 'greek' },
    { latex: '\\sigma', display: 'σ', category: 'greek' },
    
    // Operators
    { latex: '\\leq', display: '≤', category: 'operators' },
    { latex: '\\geq', display: '≥', category: 'operators' },
    { latex: '\\neq', display: '≠', category: 'operators' },
    { latex: '\\approx', display: '≈', category: 'operators' },
    { latex: '\\infty', display: '∞', category: 'operators' },
    { latex: '\\pm', display: '±', category: 'operators' },
    { latex: '\\times', display: '×', category: 'operators' },
    { latex: '\\div', display: '÷', category: 'operators' },
    
    // Logic
    { latex: '\\land', display: '∧', category: 'logic' },
    { latex: '\\lor', display: '∨', category: 'logic' },
    { latex: '\\lnot', display: '¬', category: 'logic' },
    { latex: '\\Rightarrow', display: '⇒', category: 'logic' },
    { latex: '\\Leftrightarrow', display: '⇔', category: 'logic' },
    { latex: '\\forall', display: '∀', category: 'logic' },
    { latex: '\\exists', display: '∃', category: 'logic' },
    { latex: '\\in', display: '∈', category: 'logic' },
    
    // Sets
    { latex: '\\subset', display: '⊂', category: 'sets' },
    { latex: '\\supset', display: '⊃', category: 'sets' },
    { latex: '\\cup', display: '∪', category: 'sets' },
    { latex: '\\cap', display: '∩', category: 'sets' },
    { latex: '\\emptyset', display: '∅', category: 'sets' },
    
    // Matrices
    { latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}', display: 'Matrix', category: 'matrices' },
    { latex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}', display: 'Matrix []', category: 'matrices' },
    { latex: '\\det(A)', display: 'Determinant', category: 'matrices' },
    
    // Statistics
    { latex: '\\bar{x}', display: 'x̄', category: 'stats' },
    { latex: '\\sigma^2', display: 'σ²', category: 'stats' },
    { latex: '\\binom{n}{k}', display: 'C(n,k)', category: 'stats' },
    { latex: 'P(A)', display: 'P(A)', category: 'stats' },
    { latex: 'E[X]', display: 'E[X]', category: 'stats' },
    { latex: '\\sim', display: '∼', category: 'stats' },
    { latex: '\\mathcal{N}(\\mu, \\sigma^2)', display: 'N(μ,σ²)', category: 'stats' }
  ];

  const categories = [
    { id: 'basic', name: 'Basic' },
    { id: 'calculus', name: 'Calculus' },
    { id: 'greek', name: 'Greek' },
    { id: 'operators', name: 'Operators' },
    { id: 'logic', name: 'Logic' },
    { id: 'sets', name: 'Sets' },
    { id: 'matrices', name: 'Matrices' },
    { id: 'stats', name: 'Statistics' }
  ];

  return (
    <div 
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-lg w-full math-palette-container"
      style={{
        minHeight: '500px',
        maxHeight: 'none',
        height: 'auto',
        overflow: 'visible'
      }}
    >
      {onClose && (
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium">Math Symbols</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-6 w-6 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      <div 
        className="math-palette-content"
        style={{
          overflow: 'visible',
          height: 'auto',
          maxHeight: 'none',
          display: 'block'
        }}
      >
        {categories.map(category => (
        <div key={category.id} className="math-category-container" style={{ marginBottom: '16px', display: 'block', overflow: 'visible' }}>
          <h4 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            {category.name}
          </h4>
          <div className="grid grid-cols-4 gap-1 math-symbol-grid" style={{ marginBottom: '8px', overflow: 'visible', display: 'grid' }}>
            {mathSymbols
              .filter(symbol => symbol.category === category.id)
              .map((symbol, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs p-1"
                  onClick={() => onInsert(symbol.latex)}
                  title={symbol.display}
                >
                  {symbol.display.length > 8 ? symbol.display.substring(0, 8) + '...' : symbol.display}
                </Button>
              ))}
          </div>
        </div>
        ))}
      </div>
    </div>
  );
}