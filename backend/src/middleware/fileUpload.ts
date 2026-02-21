import { Request, Response, NextFunction } from 'express';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Configure storage
const storage: StorageEngine = multer.diskStorage({
  destination: (req: any, file, cb) => {
    const userId = req.userId;
    const userDir = path.join(UPLOAD_DIR, String(userId));
    
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    
    cb(null, userDir);
  },
  filename: (req: any, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// File filter for audio formats
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'audio/mpeg',       // .mp3
    'audio/wav',        // .wav
    'audio/m4a',        // .m4a
    'audio/ogg',        // .ogg
    'audio/flac',       // .flac
    'audio/webm',       // .webm
    'audio/x-m4a',      // .m4a
    'audio/mp4',        // .m4a
  ];

  const allowedExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.webm'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file format. Allowed: ${allowedExtensions.join(', ')}`));
  }
};

export const fileUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

export const fileUploadMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const upload = fileUpload.single('audio');
  
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          code: 'FILE_TOO_LARGE',
          message: 'File size exceeds 500MB limit',
          statusCode: 413,
        });
      }
      return res.status(400).json({
        code: 'UPLOAD_ERROR',
        message: err.message,
        statusCode: 400,
      });
    } else if (err) {
      return res.status(400).json({
        code: 'INVALID_FILE',
        message: err.message,
        statusCode: 400,
      });
    }
    next();
  });
};
