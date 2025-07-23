import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on Emma Goldman's "Anarchism and Other Essays"
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    { id: "section-1", title: "Chapter 1: Anarchism - What It Really Stands For", level: 0 },
    { id: "section-2", title: "Chapter 2: The Liberation from Religion, Property, and Government", level: 0 },
    { id: "section-3", title: "Chapter 3: The State as an Instrument of Oppression", level: 0 },
    { id: "section-4", title: "Chapter 4: True Anarchism and Individual Liberation", level: 0 },
    { id: "section-5", title: "Chapter 5: Quantity vs. Quality in Modern Society", level: 0 },
    { id: "section-6", title: "Chapter 6: The Import of Direct Action", level: 0 },
    { id: "section-7", title: "Chapter 7: The Tragedy of Women's Emancipation", level: 0 },
    { id: "section-8", title: "Chapter 8: The Psychology of Political Violence", level: 0 },
    { id: "section-9", title: "Chapter 9: Political Violence and Social Conditions", level: 0 },
    { id: "section-10", title: "Chapter 10: Revolutionary Acts and Social Inequalities", level: 0 },
    { id: "section-11", title: "Chapter 11: Marriage, Love, and Individual Freedom", level: 0 }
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
        "section-1": "The history of human growth and development is at the same time",
        "section-2": "Anarchism is the great liberator of man from the phantoms",
        "section-3": "Yet even a flock of sheep would resist the chicanery",
        "section-4": "Anarchism, then, really stands for the liberation of the human mind",
        "section-5": "If I were to give a summary of the tendency of our times",
        "section-6": "The import of this is not generally understood",
        "section-7": "The cause of woman's inferiority is not to be found",
        "section-8": "The philosophy of a new social order based on liberty",
        "section-9": "A free Republic! How a myth will maintain itself",
        "section-10": "Gentlemen, in a few minutes you are to deal your blow",
        "section-11": "The popular notion about marriage and love is that they are synonymous"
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
