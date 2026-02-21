import { useState, useCallback } from 'react';
import apiClient from '../services/api';

export interface ApiRequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
  data?: any;
  params?: any;
}

export function useApi<T = any>() {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async (config: ApiRequestConfig): Promise<T | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.request<any>({
        url: config.url,
        method: config.method || 'GET',
        data: config.data,
        params: config.params,
      });
      
      setData(response.data.data || response.data);
      return response.data.data || response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || 'API request failed';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    data,
    isLoading,
    error,
    request,
    reset,
  };
}
