import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { fileUploadMiddleware } from '../middleware/fileUpload';
import UploadService from '../services/uploadService';
import { getPool } from '../config/database';
import { Lecture, ProcessingJob } from '../types';

const router = Router();

/**
 * POST /lectures - Upload a new lecture
 */
router.post(
  '/',
  fileUploadMiddleware,
  async (req: Request & { userId?: number; userEmail?: string }, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const { title, courseName, educationLevel } = req.body;
      const file = (req as any).file;

      // Validate file
      const validation = UploadService.validateFile(file);
      if (!validation.valid) {
        throw new AppError('INVALID_FILE', validation.error || 'Invalid file', 400);
      }

      // Insert lecture record
      const pool = getPool();
      const lectureResult = await pool.execute(
        `INSERT INTO lectures (user_id, file_name, file_path, file_size_bytes, status, title, course_name, override_education_level)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          file.originalname,
          file.path,
          file.size,
          'uploaded',
          title || null,
          courseName || null,
          educationLevel || null,
        ]
      );

      const lectureId = (lectureResult[0] as any).insertId;

      // Create processing job
      await pool.execute(
        `INSERT INTO processing_jobs (lecture_id, stage, status, progress_percentage)
         VALUES (?, ?, ?, ?)`,
        [lectureId, 'uploading', 'completed', 100]
      );

      const now = new Date();
      const lecture: Lecture = {
        id: lectureId,
        userId,
        fileName: file.originalname,
        filePath: file.path,
        fileSizeBytes: file.size,
        audioDurationSeconds: 0, // Will be set after transcription
        status: 'uploaded',
        title: title || undefined,
        courseName: courseName || undefined,
        overrideEducationLevel: educationLevel || undefined,
        createdAt: now,
        updatedAt: now,
        isArchived: false,
      };

      res.status(201).json({
        message: 'Lecture uploaded successfully',
        data: lecture,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /lectures - List user's lectures
 */
router.get(
  '/',
  async (req: Request & { userId?: number }, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const limit = Math.min(parseInt((req.query.limit as string) || '20'), 100);
      const offset = parseInt((req.query.offset as string) || '0');
      const includeArchived = req.query.archived === 'true';

      const pool = getPool();
      const whereClause = includeArchived
        ? 'WHERE user_id = ?'
        : 'WHERE user_id = ? AND is_archived = FALSE';

      const [lectures] = await pool.execute(
        `SELECT * FROM lectures ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [userId, limit, offset]
      );

      const [countResult] = await pool.execute(
        `SELECT COUNT(*) as total FROM lectures ${whereClause}`,
        [userId]
      );
      const total = (countResult as any[])[0]?.total || 0;

      res.json({
        message: 'Lectures retrieved successfully',
        data: {
          lectures,
          pagination: {
            total,
            limit,
            offset,
            hasMore: offset + limit < (total as number),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /lectures/:id - Get lecture details
 */
router.get(
  '/:id',
  async (req: Request & { userId?: number }, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const lectureId = parseInt(req.params.id);
      const pool = getPool();

      const [rows] = await pool.execute(
        'SELECT * FROM lectures WHERE id = ? AND user_id = ?',
        [lectureId, userId]
      );
      const lecture = (rows as any[])[0];

      if (!lecture) {
        throw new AppError('NOT_FOUND', 'Lecture not found', 404);
      }

      res.json({
        message: 'Lecture retrieved successfully',
        data: lecture,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /lectures/:id - Delete lecture
 */
router.delete(
  '/:id',
  async (req: Request & { userId?: number }, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const lectureId = parseInt(req.params.id);
      const pool = getPool();

      // Verify ownership
      const [rows1] = await pool.execute(
        'SELECT * FROM lectures WHERE id = ? AND user_id = ?',
        [lectureId, userId]
      );
      const lecture = (rows1 as any[])[0];

      if (!lecture) {
        throw new AppError('NOT_FOUND', 'Lecture not found', 404);
      }

      // Delete file
      if ((lecture as any).file_path) {
        UploadService.deleteFile((lecture as any).file_path);
      }

      // Delete from database (cascade will handle related records)
      await pool.execute('DELETE FROM lectures WHERE id = ?', [lectureId]);

      res.json({
        message: 'Lecture deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /lectures/:id/job-status - Get processing job status
 */
router.get(
  '/:id/job-status',
  async (req: Request & { userId?: number }, res: Response, next: NextFunction) => {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('UNAUTHORIZED', 'User not authenticated', 401);
      }

      const lectureId = parseInt(req.params.id);
      const pool = getPool();

      // Verify ownership
      const [rows2] = await pool.execute(
        'SELECT * FROM lectures WHERE id = ? AND user_id = ?',
        [lectureId, userId]
      );
      const lecture = (rows2 as any[])[0];

      if (!lecture) {
        throw new AppError('NOT_FOUND', 'Lecture not found', 404);
      }

      // Get job status
      const [jobRows] = await pool.execute(
        'SELECT * FROM processing_jobs WHERE lecture_id = ? ORDER BY created_at DESC LIMIT 1',
        [lectureId]
      );
      const job = (jobRows as any[])[0];

      if (!job) {
        return res.json({
          message: 'No processing job found',
          data: null,
        });
      }

      res.json({
        message: 'Job status retrieved successfully',
        data: {
          lectureId,
          stage: (job as any).stage,
          status: (job as any).status,
          progressPercentage: (job as any).progress_percentage,
          errorMessage: (job as any).error_message,
          retryCount: (job as any).retry_count,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
