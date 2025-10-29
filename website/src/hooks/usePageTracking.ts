import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recordPageVisit } from '@/utils/analyticsBackend';

export function usePageTracking() {
  const location = useLocation();

  useEffect(() => {
    // Record page visit when location changes
    const trackVisit = async () => {
      try {
        const path = location.pathname;
        
        // Prevent duplicate tracking within the same session
        const sessionKey = `visited_${path}_${Date.now() - (Date.now() % 60000)}`; // 1-minute window
        if (sessionStorage.getItem(sessionKey)) {
          return; // Already tracked this page in the current minute
        }
        
        const result = await recordPageVisit(path);
        
        if (result?.success) {
          // Mark as tracked for this session window
          sessionStorage.setItem(sessionKey, 'true');
          console.log(`📍 Tracked visit: ${path}`);
        }
      } catch (error) {
        console.error('Failed to track page visit:', error);
      }
    };

    trackVisit();
  }, [location.pathname]);
}