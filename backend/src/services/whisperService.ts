import axios from 'axios';
import config from '../config/env';

const WHISPER_API_URL = 'https://api.openai.com/v1/audio/transcriptions';
const MAX_RETRIES = 3;

export interface TranscriptionResult {
  text: string;
  language?: string;
  confidence?: number;
  lowConfidenceSegments?: Array<{
    startTime: number;
    endTime: number;
    confidence: number;
    text: string;
  }>;
  processingTimeMs: number;
}

export class WhisperService {
  /**
   * Transcribe audio file using Whisper API
   */
  static async transcribeAudio(
    filePath: string,
    apiKey: string = config.apis.openaiKey
  ): Promise<TranscriptionResult> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const formData = new FormData();
        const fileBuffer = await import('fs').then((fs) =>
          fs.promises.readFile(filePath)
        );
        const blob = new Blob([fileBuffer], { type: 'audio/mpeg' });
        formData.append('file', blob);
        formData.append('model', 'whisper-1');
        formData.append('language', 'en');
        formData.append('temperature', '0.1');

        const response = await axios.post(WHISPER_API_URL, formData, {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          timeout: 300000, // 5 minutes
        });

        const processingTimeMs = Date.now() - startTime;

        // Parse response
        const result: TranscriptionResult = {
          text: response.data.text,
          language: 'en',
          confidence: 0.95, // Whisper doesn't provide native confidence
          lowConfidenceSegments: [],
          processingTimeMs,
        };

        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`Whisper transcription attempt ${attempt} failed:`, lastError.message);

        if (attempt < MAX_RETRIES) {
          const delayMs = Math.pow(2, attempt - 1) * 500; // Exponential backoff
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    throw new Error(
      `Whisper transcription failed after ${MAX_RETRIES} attempts: ${lastError?.message || 'Unknown error'}`
    );
  }
}

export default WhisperService;
