import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

interface ApiStatus {
  isConnected: boolean;
  message: string;
  status: string;
}

interface ApiHealthResponse {
  status: string;
  api: string;
  message: string;
}

const fetchApiHealth = async (): Promise<ApiHealthResponse> => {
  const response = await axios.get('/api/health');
  return response.data;
};

export function useApiStatus() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>({
    isConnected: false,
    message: 'Checking API connection...',
    status: 'loading'
  });

  const { data, isLoading, isError } = useQuery<ApiHealthResponse>({
    queryKey: ['/api/health'],
    queryFn: fetchApiHealth,
    refetchInterval: 60000, // Check every minute
    refetchOnWindowFocus: true
  });

  useEffect(() => {
    if (isLoading) {
      setApiStatus({
        isConnected: false,
        message: 'Checking API connection...',
        status: 'loading'
      });
    } else if (isError) {
      setApiStatus({
        isConnected: false,
        message: 'Using sample data (API unavailable)',
        status: 'error'
      });
    } else if (data) {
      setApiStatus({
        isConnected: data.api === 'connected',
        message: data.message,
        status: data.status
      });
    }
  }, [data, isLoading, isError]);

  return apiStatus;
}