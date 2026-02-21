import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { getPool } from '../config/database';

const router = Router();

/**
 * GET /notes - List user's notes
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
      const searchTerm = req.query.search as string;

      const pool = getPool();

      let query = `
        SELECT l.*, t.full_text, s.summary_text, s.concepts, s.outline
        FROM lectures l
        LEFT JOIN transcriptions t ON l.id = t.lecture_id
        LEFT JOIN summaries s ON l.id = s.lecture_id
        WHERE l.user_id = ? AND l.is_archived = FALSE
      `;
      const params: any[] = [userId];

      if (searchTerm) {
        query += ` AND (l.title LIKE ? OR l.course_name LIKE ? OR s.summary_text LIKE ?)`;
        const searchPattern = `%${searchTerm}%`;
        params.push(searchPattern, searchPattern, searchPattern);
      }

      query += ` ORDER BY l.created_at DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const [notes] = await pool.execute(query, params);

      // Count total
      let countQuery = 'SELECT COUNT(*) as total FROM lectures WHERE user_id = ? AND is_archived = FALSE';
      const countParams: any[] = [userId];

      if (searchTerm) {
        countQuery += ` AND (title LIKE ? OR course_name LIKE ?)`;
        const searchPattern = `%${searchTerm}%`;
        countParams.push(searchPattern, searchPattern);
      }

      const [countResult] = await pool.execute(countQuery, countParams);
      const total = (countResult as any[])[0]?.total || 0;

      res.json({
        message: 'Notes retrieved successfully',
        data: {
          notes: (notes as any[]).map((note) => ({
            id: note.id,
            userId: note.user_id,
            fileName: note.file_name,
            status: note.status,
            title: note.title,
            courseName: note.course_name,
            transcription: note.full_text ? { fullText: note.full_text } : null,
            summary: note.summary_text
              ? {
                  summaryText: note.summary_text,
                  concepts: note.concepts ? JSON.parse(note.concepts) : [],
                  outline: note.outline ? JSON.parse(note.outline) : {},
                }
              : null,
            createdAt: note.created_at,
          })),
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
 * GET /notes/:id - Get a specific note with all details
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

      // Verify ownership and get lecture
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

      // Get summary
      const [summaryRows] = await pool.execute(
        'SELECT * FROM summaries WHERE lecture_id = ?',
        [lectureId]
      );
      const summary = (summaryRows as any[])[0];

      res.json({
        message: 'Note retrieved successfully',
        data: {
          lecture,
          transcription: transcription || null,
          summary: summary
            ? {
                ...summary,
                concepts: (summary as any).concepts ? JSON.parse((summary as any).concepts) : [],
                outline: (summary as any).outline ? JSON.parse((summary as any).outline) : {},
              }
            : null,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
