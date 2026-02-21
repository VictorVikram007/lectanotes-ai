import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { getPool } from '../config/database';

const router = Router();

/**
 * GET /summaries/:id - Get summary for a lecture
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

      // Get summary
      const [summaryRows] = await pool.execute(
        'SELECT * FROM summaries WHERE lecture_id = ?',
        [lectureId]
      );
      const summary = (summaryRows as any[])[0];

      if (!summary) {
        return res.status(404).json({
          code: 'NOT_SUMMARIZED',
          message: 'Summary not yet available',
          statusCode: 404,
        });
      }

      res.json({
        message: 'Summary retrieved successfully',
        data: {
          id: (summary as any).id,
          lectureId: (summary as any).lecture_id,
          summaryText: (summary as any).summary_text,
          concepts: (summary as any).concepts ? JSON.parse((summary as any).concepts) : [],
          outline: (summary as any).outline ? JSON.parse((summary as any).outline) : {},
          cerebrasModel: (summary as any).cerebras_model,
          summaryConfidenceScore: (summary as any).summary_confidence_score,
          processingTimeMs: (summary as any).processing_time_ms,
          createdAt: (summary as any).created_at,
          updatedAt: (summary as any).updated_at,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
