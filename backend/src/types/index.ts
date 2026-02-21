// src/types/index.ts
// TypeScript interfaces for LectaNotes AI

export interface User {
  id: number;
  email: string;
  passwordHash?: string; // Never send to client
  fullName?: string;
  educationLevel: 'high_school' | 'college' | 'graduate' | 'professional';
  institution?: string;
  createdAt: Date;
  updatedAt?: Date;
  lastLoginAt?: Date;
  isActive: boolean;
}

export interface Lecture {
  id: number;
  userId: number;
  fileName: string;
  filePath: string;
  fileSizeBytes: number;
  audioDurationSeconds: number;
  status: 'uploading' | 'uploaded' | 'transcribing' | 'transcribed' | 'summarizing' | 'complete' | 'failed';
  title?: string;
  courseName?: string;
  overrideEducationLevel?: 'high_school' | 'college' | 'graduate' | 'professional';
  createdAt: Date;
  updatedAt: Date;
  isArchived: boolean;
}

export interface Transcription {
  id: number;
  lectureId: number;
  fullText: string;
  language: string;
  whisperModel: string;
  overallConfidenceScore: number;
  lowConfidenceSegments: LowConfidenceSegment[];
  processingTimeMs: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LowConfidenceSegment {
  startMs: number;
  endMs: number;
  confidence: number;
  text: string;
  reason?: string;
}

export interface Concept {
  term: string;
  definition: string;
  importance: number; // 0-1
}

export interface OutlineSection {
  heading: string;
  subheadings?: string[];
}

export interface Summary {
  id: number;
  lectureId: number;
  summaryText: string;
  concepts: Concept[];
  outline: OutlineSection[];
  cerebrasModel: string;
  summaryConfidenceScore: number;
  processingTimeMs: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProcessingJob {
  id: number;
  lectureId: number;
  stage: 'uploading' | 'transcribing' | 'summarizing' | 'complete';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying';
  progressPercentage: number;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
  nextRetryAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LectureSharing {
  id: number;
  lectureId: number;
  sharedByUserId: number;
  sharedWithEmail: string;
  accessToken: string;
  status: 'pending' | 'accepted' | 'revoked';
  createdAt: Date;
  expiresAt: Date;
}

export interface FormattedNote {
  id: number;
  userId: number;
  title?: string;
  courseName?: string;
  status: string;
  createdAt: Date;
  fileName: string;
  transcriptionText?: string;
  transcriptionConfidence?: number;
  lowConfidenceSegments?: LowConfidenceSegment[];
  summaryText?: string;
  concepts?: Concept[];
  outline?: OutlineSection[];
  summaryConfidenceScore?: number;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

export interface AuthTokenPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface UploadResponse {
  lectureId: number;
  message: string;
  status: string;
  processingStarted: boolean;
}

export interface JobStatusResponse {
  lectureId: number;
  stage: string;
  status: string;
  progressPercentage: number;
  estimatedCompletionSeconds?: number;
  errorMessage?: string;
}
