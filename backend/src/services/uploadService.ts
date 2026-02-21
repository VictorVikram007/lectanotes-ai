import path from 'path';
import fs from 'fs';

const ALLOWED_FORMATS = ['mp3', 'wav', 'm4a', 'ogg', 'flac', 'webm'];
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const AUDIO_DURATION_TIMEOUT = 300000; // 5 minutes in ms

export class UploadService {
  /**
   * Validate file size and format
   */
  static validateFile(file: Express.Multer.File): { valid: boolean; error?: string } {
    if (!file) {
      return { valid: false, error: 'No file provided' };
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds 500MB limit`,
      };
    }

    // Check file format
    const ext = path.extname(file.originalname).toLowerCase().substring(1);
    if (!ALLOWED_FORMATS.includes(ext)) {
      return {
        valid: false,
        error: `Unsupported audio format. Allowed formats: ${ALLOWED_FORMATS.join(', ')}`,
      };
    }

    return { valid: true };
  }

  /**
   * Get audio duration from file path (stub for implementation)
   * In production, use ffprobe or similar library
   */
  static async getAudioDuration(filePath: string): Promise<number> {
    try {
      // Stub: return 0 for now
      // TODO: Implement with ffprobe/ffmpeg
      return 0;
    } catch (error) {
      console.error('Error getting audio duration:', error);
      return 0;
    }
  }

  /**
   * Clean up file if needed
   */
  static deleteFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  /**
   * Get file storage stats
   */
  static getFileStats(filePath: string): { size: number; exists: boolean } {
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        return { size: stats.size, exists: true };
      }
      return { size: 0, exists: false };
    } catch (error) {
      return { size: 0, exists: false };
    }
  }
}

export default UploadService;
