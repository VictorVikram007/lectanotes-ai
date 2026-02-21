export const uploadConfig = {
  localStorage: {
    uploadDir: 'uploads',
    maxFileSize: 500 * 1024 * 1024, // 500MB
  },
  // Can extend for S3, GCS, etc.
  storage: process.env.STORAGE_TYPE || 'local',
};

export default uploadConfig;
