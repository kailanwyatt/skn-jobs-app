import { useState, useEffect, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { API_ENDPOINTS } from '../config/api';

interface DataCheckResult {
  hasNewJobs: boolean;
  hasNewServices: boolean;
  newJobsCount: number;
  newServicesCount: number;
}

export const usePeriodicDataCheck = (intervalMs: number = 60000, enabled: boolean = true) => {
  const { jobs, services, refreshJobs, refreshServices, apiService } = useApp();
  const [lastCheckTime, setLastCheckTime] = useState<number>(Date.now());
  const [hasNewData, setHasNewData] = useState<DataCheckResult>({
    hasNewJobs: false,
    hasNewServices: false,
    newJobsCount: 0,
    newServicesCount: 0,
  });
  const [isChecking, setIsChecking] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastJobsTimestampRef = useRef<string | null>(null);
  const lastServicesTimestampRef = useRef<string | null>(null);

  const checkForNewData = async () => {
    if (isChecking) return;
    
    setIsChecking(true);
    try {
      // Get current timestamps from server
      const timestampsResponse = await apiService.request(API_ENDPOINTS.DATA_TIMESTAMPS.GET);
      
      if (timestampsResponse.success) {
        const { jobs_last_modified, services_last_modified } = timestampsResponse.data;
        if (__DEV__) {
          console.log('Received timestamps:', { jobs_last_modified, services_last_modified });
        }
        
        // Check for new data since last known timestamps
        // Only include timestamps if they exist and are valid
        const params = new URLSearchParams();
        if (lastJobsTimestampRef.current && lastJobsTimestampRef.current.trim()) {
          if (__DEV__) {
            console.log('Adding jobs_since:', lastJobsTimestampRef.current);
          }
          params.append('jobs_since', lastJobsTimestampRef.current);
        }
        if (lastServicesTimestampRef.current && lastServicesTimestampRef.current.trim()) {
          if (__DEV__) {
            console.log('Adding services_since:', lastServicesTimestampRef.current);
          }
          params.append('services_since', lastServicesTimestampRef.current);
        }
        
        const queryString = params.toString();
        const endpoint = queryString ? 
          `${API_ENDPOINTS.CHECK_NEW_DATA.GET}?${queryString}` : 
          API_ENDPOINTS.CHECK_NEW_DATA.GET;
        
        if (__DEV__) {
          console.log('Checking new data with endpoint:', endpoint);
        }
        const checkResponse = await apiService.request(endpoint);
        
        if (checkResponse.success) {
          const { has_new_jobs, has_new_services, new_jobs_count, new_services_count } = checkResponse.data;
          
          if (has_new_jobs || has_new_services) {
            setHasNewData({
              hasNewJobs: has_new_jobs,
              hasNewServices: has_new_services,
              newJobsCount: new_jobs_count,
              newServicesCount: new_services_count,
            });
          }
          
          // Update timestamp refs
          lastJobsTimestampRef.current = jobs_last_modified;
          lastServicesTimestampRef.current = services_last_modified;
        }
      }
      
      setLastCheckTime(Date.now());
      
    } catch (error) {
      if (__DEV__) {
        console.error('Error checking for new data:', error);
      }
      // Fallback: If new endpoints don't exist, silently fail
      // This ensures the app still works with older WordPress installations
    } finally {
      setIsChecking(false);
    }
  };

  const clearNewDataNotification = () => {
    setHasNewData({
      hasNewJobs: false,
      hasNewServices: false,
      newJobsCount: 0,
      newServicesCount: 0,
    });
  };

  useEffect(() => {
    // Only set up periodic checking if enabled (screen is focused)
    if (enabled) {
      // Start checking immediately when enabled
      checkForNewData();
      
      // Set up periodic checking
      intervalRef.current = setInterval(() => {
        checkForNewData();
      }, intervalMs);
    } else {
      // Clear interval when disabled (screen is not focused)
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalMs, enabled]);

  // Initialize timestamps on first load
  useEffect(() => {
    const initializeTimestamps = async () => {
      try {
        const timestampsResponse = await apiService.request(API_ENDPOINTS.DATA_TIMESTAMPS.GET);
        if (timestampsResponse.success) {
          lastJobsTimestampRef.current = timestampsResponse.data.jobs_last_modified;
          lastServicesTimestampRef.current = timestampsResponse.data.services_last_modified;
        }
      } catch (error) {
        console.error('Error initializing timestamps:', error);
        // Fallback: If new endpoints don't exist, silently fail
        // This ensures the app still works with older WordPress installations
      }
    };
    
    initializeTimestamps();
  }, []);

  return {
    hasNewData,
    isChecking,
    lastCheckTime,
    checkForNewData,
    clearNewDataNotification,
  };
};
