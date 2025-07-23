import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on Bertrand Russell's "Our Knowledge of the External World"
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    // Lecture 1: Current Tendencies
    { id: "section-1", title: "Lecture 1: Current Tendencies", level: 0 },
    { id: "section-2", title: "The Classical Tradition", level: 1 },
    { id: "section-3", title: "Evolutionism", level: 1 },
    { id: "section-4", title: "Scientific Philosophy", level: 1 },
    { id: "section-5", title: "Mysticism and Logic", level: 1 },
    
    // Lecture 2: Logic as the Essence of Philosophy
    { id: "section-6", title: "Lecture 2: Logic as the Essence of Philosophy", level: 0 },
    { id: "section-7", title: "The Nature of Logic", level: 1 },
    { id: "section-8", title: "Mathematics and Philosophy", level: 1 },
    
    // Lecture 3: On Our Knowledge of the External World
    { id: "section-9", title: "Lecture 3: Our Knowledge of the External World", level: 0 },
    { id: "section-10", title: "The Problem of Matter", level: 1 },
    { id: "section-11", title: "Sense-Data and Physics", level: 1 },
    { id: "section-12", title: "The Construction of Matter", level: 1 },
    
    // Lecture 4: The World of Physics and the World of Sense
    { id: "section-13", title: "Lecture 4: The World of Physics and the World of Sense", level: 0 },
    { id: "section-14", title: "Physical Objects and Sense-Data", level: 1 },
    { id: "section-15", title: "Space and Time in Physics", level: 1 },
    
    // Lecture 5: The Theory of Continuity
    { id: "section-16", title: "Lecture 5: The Theory of Continuity", level: 0 },
    { id: "section-17", title: "Mathematical Continuity", level: 1 },
    { id: "section-18", title: "Physical Continuity", level: 1 },
    
    // Lecture 6: The Problem of Infinity
    { id: "section-19", title: "Lecture 6: The Problem of Infinity", level: 0 },
    { id: "section-20", title: "Infinite Numbers", level: 1 },
    { id: "section-21", title: "Infinite Sets", level: 1 },
    
    // Lecture 7: The Positive Theory of Infinity
    { id: "section-22", title: "Lecture 7: The Positive Theory of Infinity", level: 0 },
    { id: "section-23", title: "Cantor's Theory", level: 1 },
    { id: "section-24", title: "Ordinal Numbers", level: 1 },
    
    // Lecture 8: On the Notion of Cause
    { id: "section-25", title: "Lecture 8: On the Notion of Cause", level: 0 },
    { id: "section-26", title: "Causation and Natural Laws", level: 1 },
    { id: "section-27", title: "Scientific Laws", level: 1 }
  ];
  
  return tableOfContents;
};

const tableOfContents = createTableOfContents();



export default function NavigationSidebar() {
  const handleNavClick = (id: string) => {
    console.log(`Clicking navigation item: ${id}`);
    
    // First try to find exact ID match
    let element = document.getElementById(id);
    console.log(`Found element by ID: ${!!element}`);
    
    // If not found, try to find the content by searching text
    if (!element) {
      const titleMap: { [key: string]: string } = {
        "section-1": "Lecture 1: CURRENT TENDENCIES",
        "section-2": "I do not propose to examine this argument in detail",
        "section-3": "One or two of the favourite doctrines of the school",
        "section-4": "What biology has rendered probable is that the diverse species",
        "section-5": "The logic used in defence of mysticism seems to me faulty",
        "section-6": "Philosophy, though it may seem to some a hopeless quest",
        "section-7": "The study of logic becomes the central study in philosophy",
        "section-8": "But the pure mathematician has gradually learnt",
        "section-9": "In the present lecture we have to consider",
        "section-10": "The problem which I propose to consider",
        "section-11": "Let us begin with the fact that the surface of a table",
        "section-12": "We have, then, to ask ourselves what we know",
        "section-13": "The question as to the nature of the physical world",
        "section-14": "In the present lecture I wish to apply the logical",
        "section-15": "The correlations of physics are more abstract",
        "section-16": "In this lecture I propose to discuss the notion",
        "section-17": "The mathematical theory of continuity is a very",
        "section-18": "Instances of change, which physics has especially",
        "section-19": "The problem of infinity, as it confronts the philosopher",
        "section-20": "In our last lecture we considered the problem",
        "section-21": "Let us now apply our theory of infinite number",
        "section-22": "In this lecture I propose to give an outline",
        "section-23": "The theory of infinite cardinal numbers",
        "section-24": "An infinite collection of finite ordinals",
        "section-25": "In the present lecture I wish to examine",
        "section-26": "When we ask what are the data for inferences",
        "section-27": "We can now understand why the old notion"
      };
      
      const searchText = titleMap[id];
      console.log(`Searching for text: ${searchText}`);
      
      if (searchText) {
        // Find all elements containing this text in the document content area
        const contentArea = document.querySelector('[data-document-content]');
        if (contentArea) {
          const allElements = contentArea.querySelectorAll('h1, h2, h3, h4, h5, h6, p');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const textContent = el.textContent || '';
            
            // Skip table of contents sections - look for actual lecture content
            // We want to skip the TOC entries and find the actual lecture headings/content
            if (textContent.includes(searchText) && 
                !textContent.includes('Table of Contents') && 
                !el.closest('.table-of-contents') &&
                // Skip short entries that are likely table of contents
                textContent.length > 100) {
              element = el as HTMLElement;
              console.log(`Found element by text search: ${el.tagName} - ${textContent.substring(0, 50)}...`);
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
    <aside className="w-48 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-3 h-full flex flex-col">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-3 flex-shrink-0">
          Table of Contents
        </h3>
        <ScrollArea className="flex-1 h-full">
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
                  <span className="block text-xs leading-tight whitespace-normal">
                    {entry.title}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
}
