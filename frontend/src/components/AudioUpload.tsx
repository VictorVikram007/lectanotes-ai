import React, { useState, useRef } from 'react';
import apiClient from '../services/api';
import { Button } from './Button';
import { UploadFormData } from '../types';

interface AudioUploadProps {
  onSuccess?: (lectureId: number) => void;
  onError?: (error: string) => void;
}

export const AudioUpload: React.FC<AudioUploadProps> = ({ onSuccess, onError }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [courseName, setCourseName] = useState('');
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_FORMATS = ['mp3', 'wav', 'm4a', 'ogg', 'flac', 'webm'];
  const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!ext || !ALLOWED_FORMATS.includes(ext)) {
      const message = `Invalid file format. Allowed: ${ALLOWED_FORMATS.join(', ')}`;
      setError(message);
      onError?.(message);
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      const message = `File size exceeds 500MB limit (${(selectedFile.size / 1024 / 1024).toFixed(2)}MB)`;
      setError(message);
      onError?.(message);
      return;
    }

    setFile(selectedFile);
    setError(null);
    setStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      const message = 'Please select a file';
      setError(message);
      onError?.(message);
      return;
    }

    if (!title.trim()) {
      const message = 'Please enter a lecture title';
      setError(message);
      onError?.(message);
      return;
    }

    setIsLoading(true);
    setStatus('uploading');
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('audio', file);
      formData.append('title', title);
      formData.append('courseName', courseName);

      const response = await apiClient.post('/api/v1/lectures', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          }
        },
      });

      setStatus('success');
      onSuccess?.(response.data.data.id);

      // Reset form
      setFile(null);
      setTitle('');
      setCourseName('');
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      const message = err.response?.data?.message || 'Upload failed';
      setError(message);
      setStatus('error');
      onError?.(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label
          htmlFor="audio-file"
          className="block text-sm font-medium text-gray-700"
        >
          Audio File (Max 500MB)
        </label>
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
            file
              ? 'border-green-500 bg-green-50'
              : 'border-gray-300 hover:border-blue-500'
          }`}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            id="audio-file"
            type="file"
            accept={ALLOWED_FORMATS.map((fmt) => `.${fmt}`).join(',')}
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Select audio file"
          />
          <div className="text-lg font-semibold text-gray-600">
            {file ? '✓ ' + file.name : '📁 Click or drag audio file'}
          </div>
          {file && (
            <p className="text-sm text-gray-500 mt-1">
              Size: {(file.size / 1024 / 1024).toFixed(2)}MB
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Lecture Title *
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Linear Algebra Fundamentals"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="course" className="block text-sm font-medium text-gray-700">
          Course Name (Optional)
        </label>
        <input
          id="course"
          type="text"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          placeholder="e.g., MATH 201"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {status === 'success' && (
        <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          Lecture uploaded successfully! Transcription will begin shortly.
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 text-center" role="status" aria-live="polite">
            Uploading... {progress}%
          </p>
        </div>
      )}

      <Button
        type="submit"
        isLoading={isLoading}
        disabled={!file || isLoading}
        className="w-full"
      >
        Upload Lecture
      </Button>
    </form>
  );
};

export default AudioUpload;
