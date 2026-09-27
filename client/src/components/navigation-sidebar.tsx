import { ScrollArea } from "@/components/ui/scroll-area";
import { useRef } from "react";
import { useReaderPreference } from "@/hooks/use-reader-preference";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on the current book content
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [];
  


  // Create navigation items based on the exact chapter list provided
  const mainSections = [
    { id: 'chapter-1', title: 'AI Logic vs. Classical Logic: Discovery vs. Formalization' },
    { id: 'chapter-2', title: 'How AI Falsifies the Enumerative Model of Induction' },
    { id: 'chapter-3', title: 'How AI Falsifies Popper\'s Theory of Scientific Discovery' },
    { id: 'chapter-4', title: 'Reverse Brain Engineering: A New Philosophy of Science' },
    { id: 'chapter-5', title: 'How AI Resolves Traditional Epistemological Debates' },
    { id: 'chapter-6', title: 'How AI Vindicates Classical Theories of Meaning: Evidence from Large Language Models for the Semantics-Pragmatics Distinction' },
    { id: 'chapter-7', title: 'How AI Vindicates Classical Theories of Grammar: Evidence from Large Language Models for the Syntax-Semantics Interface' },
    { id: 'chapter-8', title: 'How AI Vindicates the Alignment of Grammar and Logic: Evidence from Large Language Models for the Unity of Form' },
    { id: 'chapter-9', title: 'The Cognitive Architecture of Music: New Insights from Artificial Intelligence' },
    { id: 'chapter-10', title: 'From Organization to Generation: Rethinking Formalization in Light of AI' },
    { id: 'chapter-11', title: 'AI Learning and the Gettier Problem: A Solution Through Artificial Intelligence' },
    { id: 'chapter-12', title: 'The Chomskyan Challenge to Connectionism' },
    { id: 'chapter-13', title: 'AI and the Inadequacy of the Computational Theory of Mind' },
    { id: 'chapter-14', title: 'Rethinking Mind: Neural Architecture, Intelligence, and the Limits of Computational Theory' },
    { id: 'chapter-15', title: 'Universal Grammar in Language and Music: Reconciling Chomskyan Insights with Connectionism' },
    { id: 'chapter-16', title: 'The Function of Consciousness and Its Absence in Artificial Intelligence' },
    { id: 'chapter-17', title: 'AI Architecture and Theories of Self: New Perspectives on an Old Philosophical Problem' },
    { id: 'chapter-18', title: 'AI and the Nature of Explanation: A Critique of the Deductive-Nomological Model' },
    { id: 'chapter-19', title: 'Anomaly Minimization in Knowledge and AI: A Convergence' },
    { id: 'chapter-20', title: 'AI Architecture and the Binary Nature of Truth: A Defense of Continuous Properties over Multi-Valued Logic' },
    { id: 'chapter-21', title: 'Pragmatism, Interactive Knowledge, and Artificial Intelligence: A New Synthesis' }
  ];

  mainSections.forEach(section => {
    tableOfContents.push({
      id: section.id,
      title: section.title,
      level: 0
    });
  });
  
  return tableOfContents;
};

const tableOfContents = createTableOfContents();



export default function NavigationSidebar() {
  const [width, setWidth] = useReaderPreference("reader-toc-width", 192);
  const dragStart = useRef<{ x: number; width: number } | null>(null);
  const resize = (next: number) => setWidth(Math.max(48, Math.min(window.innerWidth - 8, next)));
  const handleNavClick = (id: string) => {
    console.log(`Clicking navigation item: ${id}`);
    
    // First try to find exact ID match
    let element = document.getElementById(id);
    console.log(`Found element by ID: ${!!element}`);
    
    // If not found, search for elements with data-section-id attribute
    if (!element) {
      element = document.querySelector(`[data-section-id="${id}"]`) as HTMLElement;
      console.log(`Found element by data-section-id: ${!!element}`);
    }
    
    // If still not found, search in the document content area using the section's first few words
    if (!element) {
      const section = paperContent.sections.find(s => s.id === id);
      if (section) {
        // Get the first line or two of the section content as search text
        const firstLine = section.content.split('\n')[0].substring(0, 50);
        console.log(`Searching for section content: ${firstLine}`);
        
        const contentArea = document.querySelector('[data-document-content]');
        if (contentArea) {
          const allElements = contentArea.querySelectorAll('h1, h2, h3, h4, h5, h6, p, div');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const textContent = el.textContent || '';
            
            // Look for elements containing the section content
            if (textContent.includes(firstLine) && textContent.length > 50) {
              element = el as HTMLElement;
              console.log(`Found element by content search: ${el.tagName}`);
              break;
            }
          }
        }
      }
    }
    
    if (element) {
      console.log(`Scrolling to element: ${element.tagName}#${element.id || 'no-id'}`);
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      
      // Add a temporary highlight to show the user where they landed
      element.style.backgroundColor = '#fef3c7';
      setTimeout(() => {
        element.style.backgroundColor = '';
      }, 2000);
    } else {
      console.log(`No element found for navigation ID: ${id}`);
    }
  };

  return (
    <aside aria-label="Table of contents" style={{ width: Math.max(48, width), maxWidth: "calc(100vw - 8px)" }} className="relative shrink-0 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-3 pr-4 h-full flex flex-col overflow-hidden">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-1 flex-shrink-0 break-words">
          Table of Contents
        </h3>
        <p className="text-xs text-muted-foreground mb-3 break-words">Drag right edge to resize</p>
        <ScrollArea className="flex-1 min-h-0 w-full">
          <div className="pr-2">
            <nav className="space-y-1">
              {tableOfContents.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => handleNavClick(entry.id)}
                  className={`block w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded transition-colors font-normal ${
                    entry.level === 0 ? 'text-slate-800 dark:text-slate-200' : 
                    entry.level === 1 ? 'pl-4 text-slate-700 dark:text-slate-300' : 
                    'pl-6 text-slate-700 dark:text-slate-300'
                  }`}
                  title={entry.title}
                >
                  <span className="block text-xs leading-tight whitespace-normal break-words">
                    {entry.title}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </ScrollArea>
      </div>
      <div role="separator" tabIndex={0} aria-label="Resize table of contents"
        aria-orientation="vertical" aria-valuemin={48} aria-valuemax={window.innerWidth - 8}
        aria-valuenow={Math.min(Math.max(48, width), window.innerWidth - 8)}
        title="Drag to resize. Use Left/Right arrows for precise adjustments."
        className="absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none bg-border hover:bg-primary/50 focus:bg-primary/50 focus:outline-none flex items-center justify-center"
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragStart.current = { x: e.clientX, width: e.currentTarget.parentElement!.getBoundingClientRect().width };
        }}
        onPointerMove={e => {
          if (dragStart.current) resize(dragStart.current.width + e.clientX - dragStart.current.x);
        }}
        onPointerUp={() => { dragStart.current = null; }}
        onPointerCancel={() => { dragStart.current = null; }}
        onLostPointerCapture={() => { dragStart.current = null; }}
        onKeyDown={e => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          resize(e.currentTarget.parentElement!.getBoundingClientRect().width + (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 20 : 1));
        }}
      >
        <span className="h-10 w-1 rounded bg-muted-foreground/60" />
      </div>
    </aside>
  );
}
