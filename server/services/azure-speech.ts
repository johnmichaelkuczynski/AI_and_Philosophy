import * as sdk from "microsoft-cognitiveservices-speech-sdk";
import { promises as fs } from "fs";
import path from "path";

export class AzureSpeechService {
  private speechConfig: sdk.SpeechConfig;

  constructor() {
    if (!process.env.AZURE_SPEECH_KEY || !process.env.AZURE_SPEECH_ENDPOINT) {
      throw new Error("AZURE_SPEECH_KEY and AZURE_SPEECH_ENDPOINT environment variables are required");
    }

    this.speechConfig = sdk.SpeechConfig.fromEndpoint(
      new URL(process.env.AZURE_SPEECH_ENDPOINT),
      process.env.AZURE_SPEECH_KEY
    );
    
    // Use a natural-sounding voice
    this.speechConfig.speechSynthesisVoiceName = "en-US-JennyNeural";
    this.speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio48Khz192KBitRateMonoMp3;
  }

  async synthesizeToFile(text: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputPath);
      const synthesizer = new sdk.SpeechSynthesizer(this.speechConfig, audioConfig);

      synthesizer.speakTextAsync(
        text,
        (result) => {
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            console.log(`Audio synthesis completed. File saved to: ${outputPath}`);
            synthesizer.close();
            resolve();
          } else if (result.reason === sdk.ResultReason.Canceled) {
            const cancellation = sdk.CancellationDetails.fromResult(result);
            console.error(`Speech synthesis canceled: ${cancellation.reason}`);
            if (cancellation.reason === sdk.CancellationReason.Error) {
              console.error(`Error details: ${cancellation.errorDetails}`);
            }
            synthesizer.close();
            reject(new Error(`Speech synthesis failed: ${cancellation.errorDetails}`));
          }
        },
        (err) => {
          console.error(`Speech synthesis error: ${err}`);
          synthesizer.close();
          reject(err);
        }
      );
    });
  }

  async synthesizeToBuffer(text: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const synthesizer = new sdk.SpeechSynthesizer(this.speechConfig);

      synthesizer.speakTextAsync(
        text,
        (result) => {
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            const audioData = Buffer.from(result.audioData);
            synthesizer.close();
            resolve(audioData);
          } else if (result.reason === sdk.ResultReason.Canceled) {
            const cancellation = sdk.CancellationDetails.fromResult(result);
            console.error(`Speech synthesis canceled: ${cancellation.reason}`);
            if (cancellation.reason === sdk.CancellationReason.Error) {
              console.error(`Error details: ${cancellation.errorDetails}`);
            }
            synthesizer.close();
            reject(new Error(`Speech synthesis failed: ${cancellation.errorDetails}`));
          }
        },
        (err) => {
          console.error(`Speech synthesis error: ${err}`);
          synthesizer.close();
          reject(err);
        }
      );
    });
  }

  // Create a 30-second preview from the full audio
  async createPreview(fullAudioBuffer: Buffer, durationSeconds: number = 30): Promise<Buffer> {
    // For now, we'll just return the first portion of the buffer
    // In a production environment, you'd want to use a proper audio processing library
    const previewSize = Math.min(fullAudioBuffer.length * (durationSeconds / 300), fullAudioBuffer.length);
    return fullAudioBuffer.subarray(0, previewSize);
  }

  // Estimate audio duration in seconds based on text length
  estimateDuration(text: string): number {
    // Average reading speed is about 150-200 words per minute
    // We'll use 175 words per minute as a reasonable estimate
    const words = text.split(/\s+/).length;
    const minutes = words / 175;
    return Math.ceil(minutes * 60); // Convert to seconds
  }
}