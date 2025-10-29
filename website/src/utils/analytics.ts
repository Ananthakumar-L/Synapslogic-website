// Enhanced client-side analytics with IP tracking and time-based filtering
// Tracks page visits with timestamps and IP addresses for comprehensive analysis

const VISITS_KEY = "synapslogic.page.visits";
const VISITS_DETAILED_KEY = "synapslogic.page.visits.detailed";
const VISITORS_KEY = "synapslogic.visitors.data";

type VisitsRecord = Record<string, number>;

interface VisitEntry {
  path: string;
  timestamp: string;
  ip?: string;
  userAgent?: string;
}

interface VisitorData {
  ip: string;
  firstVisit: string;
  lastVisit: string;
  visitCount: number;
  pages: string[];
  userAgent?: string;
}

export type TimePeriod = "today" | "week" | "month" | "year" | "lifetime";

function readVisits(): VisitsRecord {
  try {
    const raw = localStorage.getItem(VISITS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function readDetailedVisits(): VisitEntry[] {
  try {
    const raw = localStorage.getItem(VISITS_DETAILED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeVisits(visits: VisitsRecord): void {
  localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
}

function writeDetailedVisits(visits: VisitEntry[]): void {
  localStorage.setItem(VISITS_DETAILED_KEY, JSON.stringify(visits));
}

function readVisitors(): Record<string, VisitorData> {
  try {
    const raw = localStorage.getItem(VISITORS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeVisitors(visitors: Record<string, VisitorData>): void {
  localStorage.setItem(VISITORS_KEY, JSON.stringify(visitors));
}

async function getCurrentIP(): Promise<string> {
  try {
    // Try primary IP service
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch {
    try {
      // Fallback IP service
      const response = await fetch('https://httpbin.org/ip');
      const data = await response.json();
      return data.origin;
    } catch {
      // Use a fallback based on current timestamp and user agent for uniqueness
      const fallback = `local_${Date.now().toString(36)}_${navigator.userAgent.slice(0, 10).replace(/\s/g, '')}`;
      return fallback;
    }
  }
}

function getTimeFilterDate(period: TimePeriod): Date {
  const now = new Date();
  
  switch (period) {
    case "today":
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      return today;
    
    case "week":
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 6); // Last 7 days including today
      weekAgo.setHours(0, 0, 0, 0);
      return weekAgo;
    
    case "month":
      const monthAgo = new Date(now);
      // Handle month boundaries properly
      if (monthAgo.getMonth() === 0) {
        monthAgo.setFullYear(monthAgo.getFullYear() - 1);
        monthAgo.setMonth(11);
      } else {
        monthAgo.setMonth(monthAgo.getMonth() - 1);
      }
      monthAgo.setHours(0, 0, 0, 0);
      return monthAgo;
    
    case "year":
      const yearAgo = new Date(now);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      yearAgo.setHours(0, 0, 0, 0);
      return yearAgo;
    
    case "lifetime":
    default:
      return new Date(0); // Beginning of time
  }
}

function filterVisitsByTime(visits: VisitEntry[], period: TimePeriod): VisitEntry[] {
  if (period === "lifetime") return visits;
  
  const cutoffDate = getTimeFilterDate(period);
  return visits.filter(visit => new Date(visit.timestamp) >= cutoffDate);
}

export async function recordPageVisit(path: string): Promise<void> {
  try {
    // Get current IP address
    const currentIP = await getCurrentIP();
    const userAgent = navigator.userAgent;
    const timestamp = new Date().toISOString();
    
    // Update simple counter (for backward compatibility)
    const visits = readVisits();
    visits[path] = (visits[path] ?? 0) + 1;
    writeVisits(visits);
    
    // Add detailed entry with timestamp and IP
    const detailedVisits = readDetailedVisits();
    detailedVisits.push({
      path,
      timestamp,
      ip: currentIP,
      userAgent: userAgent
    });
    
    // Keep only last 10000 entries to prevent storage overflow
    if (detailedVisits.length > 10000) {
      detailedVisits.splice(0, detailedVisits.length - 10000);
    }
    
    writeDetailedVisits(detailedVisits);
    
    // Update visitor tracking
    const visitors = readVisitors();
    
    if (visitors[currentIP]) {
      // Update existing visitor
      visitors[currentIP].lastVisit = timestamp;
      visitors[currentIP].visitCount += 1;
      if (!visitors[currentIP].pages.includes(path)) {
        visitors[currentIP].pages.push(path);
      }
      visitors[currentIP].userAgent = userAgent;
    } else {
      // New visitor
      visitors[currentIP] = {
        ip: currentIP,
        firstVisit: timestamp,
        lastVisit: timestamp,
        visitCount: 1,
        pages: [path],
        userAgent: userAgent
      };
    }
    
    writeVisitors(visitors);
    
    console.log('Visit recorded:', { path, ip: currentIP, timestamp });
  } catch (error) {
    console.error('Error recording page visit:', error);
    
    // Fallback to basic recording without IP
    const visits = readVisits();
    visits[path] = (visits[path] ?? 0) + 1;
    writeVisits(visits);
    
    const detailedVisits = readDetailedVisits();
    detailedVisits.push({
      path,
      timestamp: new Date().toISOString()
    });
    
    if (detailedVisits.length > 10000) {
      detailedVisits.splice(0, detailedVisits.length - 10000);
    }
    
    writeDetailedVisits(detailedVisits);
  }
}

export function getTotalVisits(period: TimePeriod = "lifetime"): number {
  if (period === "lifetime") {
    const visits = readVisits();
    return Object.values(visits).reduce((s, v) => s + (typeof v === "number" ? v : 0), 0);
  }
  
  const detailedVisits = readDetailedVisits();
  const filteredVisits = filterVisitsByTime(detailedVisits, period);
  return filteredVisits.length;
}

export function getVisitsByPath(period: TimePeriod = "lifetime"): VisitsRecord {
  if (period === "lifetime") {
    return readVisits();
  }
  
  const detailedVisits = readDetailedVisits();
  const filteredVisits = filterVisitsByTime(detailedVisits, period);
  
  const pathCounts: VisitsRecord = {};
  filteredVisits.forEach(visit => {
    pathCounts[visit.path] = (pathCounts[visit.path] ?? 0) + 1;
  });
  
  return pathCounts;
}

export function clearVisits(): void {
  writeVisits({});
  writeDetailedVisits([]);
  writeVisitors({});
}

export function getRecentVisitors(limit: number = 10): VisitorData[] {
  const visitors = readVisitors();
  const visitorArray = Object.values(visitors);
  
  // Sort by last visit time (most recent first)
  return visitorArray
    .sort((a, b) => new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime())
    .slice(0, limit);
}

export function getVisitorCount(): number {
  const visitors = readVisitors();
  return Object.keys(visitors).length;
}

export function getVisitorsByIP(ip: string): VisitorData | null {
  const visitors = readVisitors();
  return visitors[ip] || null;
}

export function getAllVisitors(): VisitorData[] {
  const visitors = readVisitors();
  return Object.values(visitors);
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
      return "All Time";
  }
}

export default {
  recordPageVisit,
  getTotalVisits,
  getVisitsByPath,
  clearVisits,
  getTimePeriodLabel,
  getRecentVisitors,
  getVisitorCount,
  getVisitorsByIP,
  getAllVisitors,
};
