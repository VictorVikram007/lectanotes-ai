import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { getPool } from '../config/database';
import { Transcription } from '../types';

const router = Router();

/**
 * GET /transcriptions/:id - Get transcription for a lecture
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

      // Verify lecture ownership
      const [lectureRows] = await pool.execute(
        'SELECT * FROM lectures WHERE id = ? AND user_id = ?',
        [lectureId, userId]
      );
      const lecture = (lectureRows as any[])[0];

      if (!lecture) {
        throw new AppError('NOT_FOUND', 'Lecture not found', 404);
      }

      // Get transcription
      const [transcriptionRows] = await pool.execute(
        'SELECT * FROM transcriptions WHERE lecture_id = ?',
        [lectureId]
      );
      const transcription = (transcriptionRows as any[])[0];

      if (!transcription) {
        return res.status(404).json({
          code: 'NOT_TRANSCRIBED',
          message: 'Transcription not yet available',
          statusCode: 404,
        });
      }

      res.json({
        message: 'Transcription retrieved successfully',
        data: transcription,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
