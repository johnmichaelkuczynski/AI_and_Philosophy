import { useState, useEffect } from "react";
import { BookOpen, Edit3, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import NavigationSidebar from "@/components/navigation-sidebar";
import DocumentContent from "@/components/document-content";

import ChatInterface from "@/components/chat-interface";
import { useReaderPreference } from "@/hooks/use-reader-preference";
import ModelSelector from "@/components/model-selector";
import MathToggle from "@/components/math-toggle";
import RewriteModal from "@/components/rewrite-modal";
import PassageDiscussionModal from "@/components/passage-discussion-modal";
import QuizModal from "@/components/quiz-modal";
import StudyGuideModal from "@/components/study-guide-modal";
import StudentTestModal from "@/components/student-test-modal";

import ChunkingModal from "@/components/chunking-modal";
import { PodcastModal } from "@/components/podcast-modal";


import { initializeMathRenderer } from "@/lib/math-renderer";
import { bookContent } from "@shared/book-content";
import type { AIModel } from "@shared/schema";

// Helper function to get full document content from bookContent
function getFullDocumentContent(): string {
  return bookContent.sections.map(section => `${section.title}\n\n${section.content}`).join('\n\n');
}

export default function LivingBook() {
  const [chatOpen, setChatOpen] = useReaderPreference("reader-chat-open", 0);
  const [chatWidth, setChatWidth] = useReaderPreference("reader-chat-width", 320);
  const [selectedModel, setSelectedModel] = useState<AIModel>("openai");
  const [mathMode, setMathMode] = useState<boolean>(true);

  const [selectedTextForChat, setSelectedTextForChat] = useState<string>("");
  useEffect(() => {
    if (selectedTextForChat) setChatOpen(1);
  }, [selectedTextForChat, setChatOpen]);
  const [rewriteModalOpen, setRewriteModalOpen] = useState(false);
  const [rewriteMode, setRewriteMode] = useState<"selection" | "chunks">("chunks");
  const [selectedTextForRewrite, setSelectedTextForRewrite] = useState<string>("");
  const [passageDiscussionOpen, setPassageDiscussionOpen] = useState(false);
  const [selectedTextForDiscussion, setSelectedTextForDiscussion] = useState<string>("");
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [selectedTextForQuiz, setSelectedTextForQuiz] = useState<string>("");
  const [quizChunkIndex, setQuizChunkIndex] = useState<number | null>(null);
  const [studyGuideModalOpen, setStudyGuideModalOpen] = useState(false);
  const [selectedTextForStudyGuide, setSelectedTextForStudyGuide] = useState<string>("");
  const [studyGuideChunkIndex, setStudyGuideChunkIndex] = useState<number | null>(null);
  const [studentTestModalOpen, setStudentTestModalOpen] = useState(false);
  const [selectedTextForStudentTest, setSelectedTextForStudentTest] = useState<string>("");
  const [studentTestChunkIndex, setStudentTestChunkIndex] = useState<number | null>(null);
  const [podcastModalOpen, setPodcastModalOpen] = useState(false);
  const [selectedTextForPodcast, setSelectedTextForPodcast] = useState<string>("");

  const [chunkingModalOpen, setChunkingModalOpen] = useState(false);
  const [pendingChunkText, setPendingChunkText] = useState<string>("");



  useEffect(() => {
    initializeMathRenderer();
  }, []);



  const handleTextSelectedForChat = (text: string) => {
    setSelectedTextForChat(text);
  };

  // New function specifically for summarize functionality
  const handleSummarizeText = (text: string) => {
    // Set the text and add a summary instruction prefix
    const summaryPrompt = `Please provide a concise Cliff's Notes-style summary of the following text:\n\n${text}`;
    setSelectedTextForChat(summaryPrompt);
  };

  const handleSelectedTextUsed = () => {
    setSelectedTextForChat("");
  };



  const handleRewriteFromSelection = (text: string) => {
    setSelectedTextForRewrite(text);
    setRewriteMode("selection");
    setRewriteModalOpen(true);
  };

  const handleChunkRewrite = () => {
    setSelectedTextForRewrite("");
    setRewriteMode("chunks");
    setRewriteModalOpen(true);
  };

  const handleRewriteModalClose = () => {
    setRewriteModalOpen(false);
    setSelectedTextForRewrite("");
  };

  const handlePassageDiscussion = (text: string) => {
    setSelectedTextForDiscussion(text);
    setPassageDiscussionOpen(true);
  };

  const handlePassageDiscussionClose = () => {
    setPassageDiscussionOpen(false);
    setSelectedTextForDiscussion("");
  };



  const handleChunkAction = (chunk: string, chunkIndex: number, action: 'quiz' | 'chat' | 'rewrite' | 'study-guide' | 'student-test') => {
    if (action === 'quiz') {
      setSelectedTextForQuiz(chunk);
      setQuizChunkIndex(chunkIndex);
      setQuizModalOpen(true);
    } else if (action === 'chat') {
      setSelectedTextForChat(chunk);
    } else if (action === 'rewrite') {
      setSelectedTextForRewrite(chunk);
      setRewriteMode("selection");
      setRewriteModalOpen(true);
    } else if (action === 'study-guide') {
      setSelectedTextForStudyGuide(chunk);
      setStudyGuideChunkIndex(chunkIndex);
      setStudyGuideModalOpen(true);
    } else if (action === 'student-test') {
      setSelectedTextForStudentTest(chunk);
      setStudentTestChunkIndex(chunkIndex);
      setStudentTestModalOpen(true);
    }
  };

  const handleCreateStudyGuideFromSelection = (text: string) => {
    const wordCount = text.split(/\s+/).length;
    
    if (wordCount > 1000) {
      setPendingChunkText(text);
      setChunkingModalOpen(true);
    } else {
      setSelectedTextForStudyGuide(text);
      setStudyGuideChunkIndex(null);
      setStudyGuideModalOpen(true);
    }
  };

  const handleTestMeFromSelection = (text: string) => {
    const wordCount = text.split(/\s+/).length;
    
    if (wordCount > 1000) {
      setPendingChunkText(text);
      setChunkingModalOpen(true);
    } else {
      setSelectedTextForStudentTest(text);
      setStudentTestChunkIndex(null);
      setStudentTestModalOpen(true);
    }
  };

  const handleStudyGuideModalClose = () => {
    setStudyGuideModalOpen(false);
    setSelectedTextForStudyGuide("");
    setStudyGuideChunkIndex(null);
  };

  const handleStudentTestModalClose = () => {
    setStudentTestModalOpen(false);
    setSelectedTextForStudentTest("");
    setStudentTestChunkIndex(null);
  };

  const handlePodcastFromSelection = (text: string) => {
    const wordCount = text.split(/\s+/).length;
    
    if (wordCount > 3000) {
      // Automatically truncate to first 3000 words for podcast generation
      const words = text.split(/\s+/).slice(0, 3000);
      setSelectedTextForPodcast(words.join(' '));
    } else {
      setSelectedTextForPodcast(text);
    }
    setPodcastModalOpen(true);
  };

  const handlePodcastModalClose = () => {
    setPodcastModalOpen(false);
    setSelectedTextForPodcast("");
  };

  const handleQuizModalClose = () => {
    setQuizModalOpen(false);
    setSelectedTextForQuiz("");
    setQuizChunkIndex(null);
  };

  const handleChunkingModalClose = () => {
    setChunkingModalOpen(false);
    setPendingChunkText("");
  };






  const getFullDocumentText = () => {
    return bookContent.sections
      .map((section) => section.content)
      .join('\n\n');
  };



  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex flex-wrap items-center justify-between min-h-16 py-2 gap-y-2">
            <div className="flex items-center space-x-1 sm:space-x-3">
              <BookOpen className="text-primary text-base sm:text-lg" />
              <div className="flex flex-col">
                <h1 className="font-inter font-semibold text-sm sm:text-base text-foreground">
                  {bookContent.title}
                </h1>
                <div className="hidden sm:flex items-center space-x-3">
                  <a 
                    href="mailto:zhi@zhisystems.org"
                    className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    Contact Us
                  </a>
                  <a
                    href="/administrative"
                    className="text-xs text-muted-foreground/60 hover:text-muted-foreground hover:underline"
                    data-testid="link-administrative"
                  >
                    Administrative
                  </a>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1 sm:gap-2 md:gap-3">
              <MathToggle 
                mathMode={mathMode} 
                onToggle={setMathMode} 
              />

              <Button
                variant="outline"
                size="sm"
                onClick={handleChunkRewrite}
                className="flex items-center space-x-1 sm:space-x-2"
              >
                <Edit3 className="w-4 h-4" />
                <span className="hidden sm:inline">Rewrite Document</span>
                <span className="sm:hidden">Rewrite</span>
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const fullText = getFullDocumentContent();
                  handleCreateStudyGuideFromSelection(fullText);
                }}
                className="flex items-center space-x-1 sm:space-x-2 text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Study Guide</span>
                <span className="sm:hidden">Guide</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const fullText = getFullDocumentContent();
                  handlePodcastFromSelection(fullText);
                }}
                className="flex items-center space-x-1 sm:space-x-2 text-purple-600 border-purple-200 hover:bg-purple-50"
              >
                🎧
                <span className="hidden sm:inline">Generate Podcast</span>
                <span className="sm:hidden">Podcast</span>
              </Button>

              <ModelSelector 
                selectedModel={selectedModel} 
                onModelChange={setSelectedModel} 
              />

            </div>
          </div>
        </div>
      </header>

      <div className="flex justify-end border-b px-4 py-1">
        <Button variant="ghost" size="sm" aria-expanded={Boolean(chatOpen)} aria-controls="reader-chat" onClick={() => setChatOpen(chatOpen ? 0 : 1)}>
          {chatOpen ? "Minimize chat" : "Open chat"}
        </Button>
      </div>
      <div className="flex w-full flex-wrap md:flex-nowrap">
        {/* Navigation Sidebar - Made narrower */}
        <div className="hidden md:block md:w-48 flex-shrink-0">
          <NavigationSidebar />
        </div>

        {/* Main Content Area - Made wider */}
        <main 
          className="flex-1 px-4"
          style={{ 
            minWidth: '0',
            maxWidth: 'none',
            overflow: 'visible'
          }}
        >
          {/* Document Content */}
          <DocumentContent 
            mathMode={mathMode}
            onTextSelectedForChat={handleSummarizeText}
            onRewriteFromSelection={handleRewriteFromSelection}
            onPassageDiscussion={handlePassageDiscussion}
            onCreateStudyGuide={handleCreateStudyGuideFromSelection}
            onTestMe={handleTestMeFromSelection}
            onPodcast={handlePodcastFromSelection}
          />
        </main>

        {/* Chat Panel - Made narrower */}
        <div id="reader-chat" hidden={!chatOpen} className="w-full md:w-[var(--chat-width)] flex-shrink-0 min-w-0" style={{ "--chat-width": `${Math.min(480, Math.max(260, chatWidth))}px` } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-2 border-l bg-muted p-2">
            <label className="text-xs flex items-center gap-2">
              Chat width
              <input aria-label="Chat width" type="range" min="260" max="480" step="20" value={chatWidth} onChange={e => setChatWidth(Number(e.target.value))} className="w-24" />
            </label>
            <Button size="sm" variant="ghost" onClick={() => setChatOpen(0)}>Minimize chat</Button>
          </div>
          <ChatInterface 
            selectedModel={selectedModel} 
            mathMode={mathMode}
            selectedText={selectedTextForChat}
            onSelectedTextUsed={() => setSelectedTextForChat("")}
          />
        </div>
      </div>



      {/* Rewrite Modal */}
      <RewriteModal
        isOpen={rewriteModalOpen}
        onClose={handleRewriteModalClose}
        selectedModel={selectedModel}
        mode={rewriteMode}
        selectedText={selectedTextForRewrite}
        fullDocumentText={getFullDocumentContent()}
      />

      {/* Passage Discussion Modal */}
      <PassageDiscussionModal
        isOpen={passageDiscussionOpen}
        onClose={handlePassageDiscussionClose}
        selectedText={selectedTextForDiscussion}
        selectedModel={selectedModel}
        mathMode={mathMode}
      />

      {/* Quiz Modal */}
      <QuizModal
        isOpen={quizModalOpen}
        onClose={handleQuizModalClose}
        sourceText={selectedTextForQuiz}
        chunkIndex={quizChunkIndex}
        selectedModel={selectedModel}
        mathMode={mathMode}
      />

      {/* Study Guide Modal */}
      <StudyGuideModal
        isOpen={studyGuideModalOpen}
        onClose={handleStudyGuideModalClose}
        sourceText={selectedTextForStudyGuide}
        chunkIndex={studyGuideChunkIndex}
        selectedModel={selectedModel}
        mathMode={mathMode}
      />

      {/* Student Test Modal */}
      <StudentTestModal
        isOpen={studentTestModalOpen}
        onClose={handleStudentTestModalClose}
        selectedText={selectedTextForStudentTest}
        selectedModel={selectedModel}
        mathMode={mathMode}
        chunkIndex={studentTestChunkIndex ?? undefined}
      />

      {/* Podcast Modal */}
      <PodcastModal
        isOpen={podcastModalOpen}
        onClose={handlePodcastModalClose}
        sourceText={selectedTextForPodcast}
        selectedModel={selectedModel}
      />

      {/* Chunking Modal */}
      <ChunkingModal
        isOpen={chunkingModalOpen}
        onClose={handleChunkingModalClose}
        text={pendingChunkText}
        onChunkAction={handleChunkAction}
      />

    </div>
  );
}
