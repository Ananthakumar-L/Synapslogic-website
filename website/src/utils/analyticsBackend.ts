// Backend-integrated analytics utility
// Communicates with Express.js server for IP collection and analytics

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export type TimePeriod = "today" | "week" | "month" | "year" | "lifetime";

interface VisitResponse {
  success: boolean;
  message: string;
  visitorInfo?: {
    country: string;
    city: string;
  };
}

interface AnalyticsResponse {
  totalVisits: number;
  visitsByPath: Record<string, number>;
  period: string;
}

interface VisitorStats {
  totalUniqueIPs: number;
  totalPageViews: number;
  userPageViews: number;
  adminPageViews: number;
  recentVisitors: Array<{
    ip: string;
    lastVisit: string;
    visitCount: number;
    userVisits: number;
    adminVisits: number;
  }>;
  allVisitors: Array<{
    ip: string;
    firstVisit: string;
    lastVisit: string;
    visitCount: number;
    userVisits: number;
    adminVisits: number;
    userAgent: string;
  }>;
}

// Record page visit with IP collection
export async function recordPageVisit(path: string): Promise<VisitResponse | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics/visit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error recording page visit:', error);
    
    // Fallback to localStorage if server is unavailable
    recordLocalVisit(path);
    return null;
  }
}

// Get analytics data from server
export async function getTotalVisits(period: TimePeriod = "lifetime"): Promise<number> {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics?period=${period}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: AnalyticsResponse = await response.json();
    return data.totalVisits;
  } catch (error) {
    console.error('Error getting total visits:', error);
    
    // Fallback to localStorage
    return getLocalTotalVisits(period);
  }
}

// Get visits by path from server
export async function getVisitsByPath(period: TimePeriod = "lifetime"): Promise<Record<string, number>> {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics?period=${period}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: AnalyticsResponse = await response.json();
    return data.visitsByPath;
  } catch (error) {
    console.error('Error getting visits by path:', error);
    
    // Fallback to localStorage
    return getLocalVisitsByPath(period);
  }
}

// Get visitor statistics
export async function getVisitorStats(): Promise<VisitorStats | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/visitors`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: VisitorStats = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting visitor stats:', error);
    return null;
  }
}

// Check server health
export async function checkServerHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    console.error('Server health check failed:', error);
    return false;
  }
}

// Fallback localStorage functions (for when server is unavailable)
const VISITS_KEY = "synapslogic.page.visits";
const VISITS_DETAILED_KEY = "synapslogic.page.visits.detailed";

interface VisitEntry {
  path: string;
  timestamp: string;
}

function recordLocalVisit(path: string): void {
  try {
    // Update simple counter
    const visits = JSON.parse(localStorage.getItem(VISITS_KEY) || '{}');
    visits[path] = (visits[path] || 0) + 1;
    localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
    
    // Add detailed entry
    const detailedVisits = JSON.parse(localStorage.getItem(VISITS_DETAILED_KEY) || '[]');
    detailedVisits.push({
      path,
      timestamp: new Date().toISOString()
    });
    
    // Keep only last 1000 entries
    if (detailedVisits.length > 1000) {
      detailedVisits.splice(0, detailedVisits.length - 1000);
    }
    
    localStorage.setItem(VISITS_DETAILED_KEY, JSON.stringify(detailedVisits));
  } catch (error) {
    console.error('Error recording local visit:', error);
  }
}

function getLocalTotalVisits(period: TimePeriod): number {
  try {
    if (period === "lifetime") {
      const visits = JSON.parse(localStorage.getItem(VISITS_KEY) || '{}') as Record<string, number>;
      return Object.values(visits).reduce((sum: number, count: number) => {
        return sum + (typeof count === 'number' ? count : 0);
      }, 0);
    }
    
    const detailedVisits: VisitEntry[] = JSON.parse(localStorage.getItem(VISITS_DETAILED_KEY) || '[]');
    const filteredVisits = filterLocalVisitsByTime(detailedVisits, period);
    return filteredVisits.length;
  } catch (error) {
    console.error('Error getting local total visits:', error);
    return 0;
  }
}

function getLocalVisitsByPath(period: TimePeriod): Record<string, number> {
  try {
    if (period === "lifetime") {
      return JSON.parse(localStorage.getItem(VISITS_KEY) || '{}');
    }
    
    const detailedVisits: VisitEntry[] = JSON.parse(localStorage.getItem(VISITS_DETAILED_KEY) || '[]');
    const filteredVisits = filterLocalVisitsByTime(detailedVisits, period);
    
    const pathCounts: Record<string, number> = {};
    filteredVisits.forEach(visit => {
      pathCounts[visit.path] = (pathCounts[visit.path] || 0) + 1;
    });
    
    return pathCounts;
  } catch (error) {
    console.error('Error getting local visits by path:', error);
    return {};
  }
}

function filterLocalVisitsByTime(visits: VisitEntry[], period: TimePeriod): VisitEntry[] {
  if (period === "lifetime") return visits;
  
  const now = new Date();
  let cutoffDate: Date;
  
  switch (period) {
    case "today":
      cutoffDate = new Date(now);
      cutoffDate.setHours(0, 0, 0, 0);
      break;
    case "week":
      cutoffDate = new Date(now);
      cutoffDate.setDate(cutoffDate.getDate() - 6);
      cutoffDate.setHours(0, 0, 0, 0);
      break;
    case "month":
      cutoffDate = new Date(now);
      cutoffDate.setMonth(cutoffDate.getMonth() - 1);
      cutoffDate.setHours(0, 0, 0, 0);
      break;
    case "year":
      cutoffDate = new Date(now);
      cutoffDate.setFullYear(cutoffDate.getFullYear() - 1);
      cutoffDate.setHours(0, 0, 0, 0);
      break;
    default:
      return visits;
  }
  
  return visits.filter(visit => new Date(visit.timestamp) >= cutoffDate);
}

export function getTimePeriodLabel(period: TimePeriod): string {
  switch (period) {
    case "today":
      return "Today";
    case "week":
      return "This Week";
    case "month":
      return "This Month";
    case "year":
      return "This Year";
    case "lifetime":
      return "All Time";
    default:
      return "Unknown";
  }
}

// Legacy function for compatibility
export function clearVisits(): void {
  localStorage.removeItem(VISITS_KEY);
  localStorage.removeItem(VISITS_DETAILED_KEY);
  console.warn('clearVisits: This function only clears local storage. Server data is not affected.');
}