// User type
export interface User {
  id: number;
  email: string;
  fullName?: string;
  educationLevel?: 'high_school' | 'college' | 'graduate' | 'professional';
  institution?: string;
  createdAt?: Date;
  lastLoginAt?: Date;
  isActive?: boolean;
}

// Lecture type
export interface Lecture {
  id: number;
  userId: number;
  fileName: string;
  filePath: string;
  fileSizeBytes?: number;
  audioDurationSeconds?: number;
  status: 'uploading' | 'uploaded' | 'transcribing' | 'transcribed' | 'summarizing' | 'complete' | 'failed';
  title?: string;
  courseName?: string;
  overrideEducationLevel?: 'high_school' | 'college' | 'graduate' | 'professional';
  createdAt?: Date;
  updatedAt?: Date;
  isArchived?: boolean;
}

// Transcription type
export interface Transcription {
  id: number;
  lectureId: number;
  fullText: string;
  language?: string;
  whisperModel?: string;
  overallConfidenceScore?: number;
  lowConfidenceSegments?: Array<{
    startTime: number;
    endTime: number;
    confidence: number;
    text: string;
  }>;
  processingTimeMs?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Concept type
export interface Concept {
  term: string;
  definition: string;
  importance: number; // 0-1
}

// Outline item type
export interface OutlineItem {
  heading: string;
  subheadings?: OutlineItem[];
}

// Summary type
export interface Summary {
  id: number;
  lectureId: number;
  summaryText: string;
  concepts: Concept[];
  outline: OutlineItem[];
  cerebrasModel?: string;
  summaryConfidenceScore?: number;
  processingTimeMs?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Processing Job type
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
  createdAt?: Date;
  updatedAt?: Date;
}

// Lecture Sharing type
export interface LectureSharing {
  id: number;
  lectureId: number;
  sharedByUserId: number;
  sharedWithEmail: string;
  accessToken: string;
  status: 'pending' | 'accepted' | 'revoked';
  createdAt?: Date;
  expiresAt?: Date;
}

// Formatted Note type (combined view)
export interface FormattedNote {
  lecture: Lecture;
  transcription?: Transcription;
  summary?: Summary;
  processingJob?: ProcessingJob;
}

// API Response types
export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
  code?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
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

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  fullName: string;
}

export interface UploadFormData {
  file: File;
  title?: string;
  courseName?: string;
  educationLevel?: 'high_school' | 'college' | 'graduate' | 'professional';
}
