import { generateAIResponse } from "./ai-models";
import type { AIModel } from "@shared/schema";

export async function generatePodcastScript(sourceText: string, model: AIModel): Promise<string> {
  // Limit source text to first 3000 words for manageable podcast length
  const words = sourceText.split(/\s+/);
  const limitedText = words.slice(0, 3000).join(' ');

  const prompt = `Create a podcast-style script based on the following text. Follow this exact structure:

**PART 1: BRIEF SUMMARY**
Provide a concise 2-3 paragraph summary of the main ideas and arguments in the text.

**PART 2: STRENGTHS AND WEAKNESSES**
Discuss 2-3 key strengths of this work and 2-3 potential weaknesses or limitations.

**PART 3: READER BENEFITS AND CHALLENGES**
Explain what readers might gain from engaging with this text and what they may find difficult or challenging.

**PART 4: FIVE REPRESENTATIVE QUOTATIONS**
Select and present five high-quality, representative quotations from the text that capture its essence. Introduce each quote with context.

Write in a conversational, engaging podcast style suitable for audio narration. Use clear transitions between sections. Avoid complex formatting or symbols that don't read well aloud.

Text to analyze:
${limitedText}`;

  try {
    const script = await generateAIResponse(model, prompt, true);
    return cleanScriptForAudio(script);
  } catch (error) {
    console.error('Error generating podcast script:', error);
    throw new Error('Failed to generate podcast script');
  }
}

function cleanScriptForAudio(script: string): string {
  return script
    // Remove markdown formatting
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/#{1,6}\s*/g, '')
    // Clean up quotes and formatting
    .replace(/"/g, '"')
    .replace(/'/g, "'")
    // Remove excessive whitespace
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim();
}