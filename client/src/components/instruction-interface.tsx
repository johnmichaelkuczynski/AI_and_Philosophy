import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import VoiceRecorder from "@/components/voice-recorder";
import type { AIModel } from "@shared/schema";
import { useReaderPreference } from "@/hooks/use-reader-preference";

interface InstructionInterfaceProps {
  selectedModel: AIModel;
  mathMode?: boolean;
  initialQuestion?: string;
  onQuestionProcessed?: () => void;
}

export default function InstructionInterface({ selectedModel, mathMode = true, initialQuestion, onQuestionProcessed }: InstructionInterfaceProps) {
  const [expanded, setExpanded] = useReaderPreference("reader-instructions-open", 0);
  const [panelHeight, setPanelHeight] = useReaderPreference("reader-instructions-height", 240);
  const [instruction, setInstruction] = useState("");
  const [response, setResponse] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-fill with highlighted text question
  useEffect(() => {
    if (initialQuestion) {
      setExpanded(1);
      setInstruction(initialQuestion);
      if (onQuestionProcessed) {
        onQuestionProcessed();
      }
    }
  }, [initialQuestion, onQuestionProcessed]);

  const instructionMutation = useMutation({
    mutationFn: async (data: { instruction: string; model: AIModel }) => {
      const response = await apiRequest("/api/instruction", {
        method: "POST",
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: async (data) => {
      // Show the response directly in the instruction interface
      setResponse(data.response);
      setShowResponse(true);
      setInstruction("");
      
      toast({
        title: "Response Ready",
        description: "Your AI response is displayed below",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!instruction.trim()) return;
    
    instructionMutation.mutate({
      instruction: instruction.trim(),
      model: selectedModel,
    });
  };

  return (
    <section className="bg-card border-t border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-sm">AI Instructions</h2>
        <Button variant="ghost" size="sm" aria-expanded={Boolean(expanded)} aria-controls="instruction-body" onClick={() => setExpanded(expanded ? 0 : 1)}>
          {expanded ? "Minimize instructions" : "Open instructions"}
        </Button>
      </div>
      <div id="instruction-body" hidden={!expanded}>
        <label className="flex items-center gap-3 py-2 text-xs">
          Instructions height
          <input aria-label="Instructions height" type="range" min="160" max="480" step="20" value={panelHeight} onChange={e => setPanelHeight(Number(e.target.value))} />
        </label>
      <div className="overflow-auto max-h-[60dvh] pr-2" style={{ height: Math.min(480, Math.max(160, panelHeight)) }}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (instruction.trim() && !instructionMutation.isPending) {
                  handleSubmit(e);
                }
              }
            }}
            className="w-full h-20 min-h-12 resize-y focus:ring-2 focus:ring-blue-500"
            placeholder="Ask a question, give a command, or modify the content... (Press Enter to send, Shift+Enter for new line)"
          />
          <div className="flex justify-between items-center">
            <VoiceRecorder 
              onTranscription={(text) => setInstruction(prev => prev + (prev ? ' ' : '') + text)}
              disabled={instructionMutation.isPending}
            />
            <Button
              type="submit"
              disabled={!instruction.trim() || instructionMutation.isPending}
              className="flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>
                {instructionMutation.isPending ? "Processing..." : "Send Instruction"}
              </span>
            </Button>
          </div>
        </form>
        
        {/* AI Response Display */}
        {showResponse && (
          <div className="mt-6 p-4 bg-muted rounded-lg border">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-foreground">AI Response:</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowResponse(false)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {response}
            </div>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
