import axios from 'axios';
import config from '../config/env';
import { Concept, OutlineSection } from '../types';

const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1/chat/completions';
const MAX_RETRIES = 2;

export interface SummarizationResult {
  summaryText: string;
  concepts: Concept[];
  outline: OutlineSection[];
  confidence?: number;
  processingTimeMs: number;
}

export class CerebrasService {
  /**
   * Summarize transcription using Cerebras AI
   */
  static async summarizeTranscription(
    text: string,
    educationLevel: string = 'college',
    apiKey: string = config.apis.cerebrasKey
  ): Promise<SummarizationResult> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    const prompt = this.buildPrompt(text, educationLevel);

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await axios.post(
          CEREBRAS_API_URL,
          {
            model: 'gpt-oss-120b',
            messages: [
              {
                role: 'system',
                content: `You are an expert academic note-taking assistant. Generate summaries appropriate for ${educationLevel}-level students.`,
              },
              {
                role: 'user',
                content: prompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 2000,
          },
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 30000, // 30 seconds
          }
        );

        const processingTimeMs = Date.now() - startTime;
        const content = response.data.choices[0]?.message?.content || '';

        // Parse JSON response
        const result = this.parseResponse(content);
        result.processingTimeMs = processingTimeMs;

        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.error(`Cerebras summarization attempt ${attempt} failed:`, lastError.message);

        if (attempt < MAX_RETRIES) {
          const delayMs = Math.pow(2, attempt - 1) * 1000; // Exponential backoff
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    // Fallback: generate basic summary if Cerebras fails
    console.warn('Falling back to basic summarization');
    return this.generateBasicSummary(text);
  }

  private static buildPrompt(text: string, educationLevel: string): string {
    return `Analyze this lecture transcription and provide:
1. A ${educationLevel}-level summary (2-3 paragraphs)
2. Key concepts as JSON array: [{"term": "...", "definition": "...", "importance": 0.0-1.0}, ...]
3. An outline as nested JSON: {"heading": "...", "subheadings": [{"heading": "...", "subheadings": [...]}]}

Transcription:
${text}

Provide ONLY valid JSON in this format:
{
  "summary": "...",
  "concepts": [...],
  "outline": {...}
}`;
  }

  private static parseResponse(content: string): SummarizationResult {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return {
        summaryText: parsed.summary || '',
        concepts: Array.isArray(parsed.concepts)
          ? parsed.concepts.map((c: any) => ({
              term: c.term || '',
              definition: c.definition || '',
              importance: c.importance || 0.5,
            }))
          : [],
        outline: parsed.outline || [{ heading: 'Overview', subheadings: [] }],
        confidence: 0.9,
        processingTimeMs: 0,
      };
    } catch (error) {
      console.error('Error parsing Cerebras response:', error);
      return {
        summaryText: content,
        concepts: [],
        outline: [{ heading: 'Overview', subheadings: [] }],
        confidence: 0.5,
        processingTimeMs: 0,
      };
    }
  }

  private static generateBasicSummary(text: string): SummarizationResult {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim());
    const summaryText = sentences.slice(0, Math.ceil(sentences.length / 3)).join('. ');

    return {
      summaryText,
      concepts: [],
      outline: [{ heading: 'Overview', subheadings: [] }],
      confidence: 0.3,
      processingTimeMs: 0,
    };
  }
}

export default CerebrasService;
