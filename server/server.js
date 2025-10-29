import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for React
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.CORS_ORIGIN?.split(',') || ['https://synapslogic-website.vercel.app'] // Your Vercel frontend domain
    : ['http://localhost:8080', 'http://localhost:5173'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Data storage paths
const DATA_DIR = path.join(__dirname, 'data');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');
const VISITORS_FILE = path.join(DATA_DIR, 'visitors.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper function to get client IP
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] ||
         req.connection?.remoteAddress ||
         req.socket?.remoteAddress ||
         req.ip ||
         'unknown';
}

// Helper function to get geolocation data
async function getGeolocation(ip) {
  if (ip === 'unknown' || ip === '::1' || ip === '127.0.0.1' || ip.startsWith('192.168.')) {
    return {
      country: 'Local',
      city: 'Local',
      region: 'Local',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  try {
    // Using ip-api.com (free service with 1000 requests/hour limit)
    const response = await axios.get(`http://ip-api.com/json/${ip}?fields=status,country,countryCode,region,regionName,city,timezone,isp,org`);
    
    if (response.data.status === 'success') {
      return {
        country: response.data.country || 'Unknown',
        countryCode: response.data.countryCode || 'XX',
        region: response.data.regionName || 'Unknown',
        city: response.data.city || 'Unknown',
        timezone: response.data.timezone || 'UTC',
        isp: response.data.isp || 'Unknown',
        org: response.data.org || 'Unknown'
      };
    }
  } catch (error) {
    console.error('Geolocation API error:', error.message);
  }

  return {
    country: 'Unknown',
    countryCode: 'XX',
    region: 'Unknown',
    city: 'Unknown',
    timezone: 'UTC',
    isp: 'Unknown',
    org: 'Unknown'
  };
}

// Helper functions for data persistence
function readAnalytics() {
  try {
    if (fs.existsSync(ANALYTICS_FILE)) {
      const data = fs.readFileSync(ANALYTICS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading analytics:', error);
  }
  return { visits: {}, detailedVisits: [] };
}

function writeAnalytics(data) {
  try {
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing analytics:', error);
  }
}

function readVisitors() {
  try {
    if (fs.existsSync(VISITORS_FILE)) {
      const data = fs.readFileSync(VISITORS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading visitors:', error);
  }
  return [];
}

function writeVisitors(data) {
  try {
    fs.writeFileSync(VISITORS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing visitors:', error);
  }
}

// API Routes

// Record page visit with real IP tracking (no geolocation)
app.post('/api/analytics/visit', async (req, res) => {
  try {
    const { path: visitPath } = req.body;
    const clientIP = getClientIP(req);
    const timestamp = new Date().toISOString();
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    // Determine if this is an admin visit
    const isAdminView = visitPath.includes('/admin');
    
    console.log(`📍 ${isAdminView ? 'Admin' : 'User'} visit: ${clientIP} -> ${visitPath} at ${timestamp}`);
    
    // Read current analytics
    const analytics = readAnalytics();
    
    // Update path visit count
    analytics.visits[visitPath] = (analytics.visits[visitPath] || 0) + 1;
    
    // Add detailed visit entry
    const visitEntry = {
      path: visitPath,
      timestamp,
      ip: clientIP,
      userAgent,
      isAdmin: isAdminView
    };
    
    analytics.detailedVisits.push(visitEntry);
    
    // Keep only last 10000 entries to prevent file bloat
    if (analytics.detailedVisits.length > 10000) {
      analytics.detailedVisits = analytics.detailedVisits.slice(-10000);
    }
    
    // Update total visits
    analytics.totalVisits = analytics.detailedVisits.length;
    
    // Save analytics
    writeAnalytics(analytics);
    
    // Update visitors list (unique IPs)
    const visitors = readVisitors();
    const existingVisitor = visitors.find(v => v.ip === clientIP);
    
    if (!existingVisitor) {
      visitors.push({
        ip: clientIP,
        firstVisit: timestamp,
        lastVisit: timestamp,
        visitCount: 1,
        userVisits: isAdminView ? 0 : 1,
        adminVisits: isAdminView ? 1 : 0,
        userAgent
      });
      console.log(`✨ New unique visitor: ${clientIP} (${isAdminView ? 'Admin' : 'User'})`);
    } else {
      existingVisitor.lastVisit = timestamp;
      existingVisitor.visitCount += 1;
      if (isAdminView) {
        existingVisitor.adminVisits = (existingVisitor.adminVisits || 0) + 1;
      } else {
        existingVisitor.userVisits = (existingVisitor.userVisits || 0) + 1;
      }
      existingVisitor.userAgent = userAgent;
      console.log(`🔄 Returning visitor: ${clientIP} (${existingVisitor.visitCount} total, ${existingVisitor.userVisits || 0} user, ${existingVisitor.adminVisits || 0} admin)`);
    }
    
    writeVisitors(visitors);
    
    res.json({ 
      success: true, 
      message: 'Visit recorded',
      visitorInfo: {
        ip: clientIP,
        isAdmin: isAdminView
      }
    });
    
  } catch (error) {
    console.error('Error recording visit:', error);
    res.status(500).json({ success: false, error: 'Failed to record visit' });
  }
});

// Get analytics data
app.get('/api/analytics', (req, res) => {
  try {
    const { period = 'lifetime' } = req.query;
    const analytics = readAnalytics();
    
    // Filter visits by time period
    let filteredVisits = analytics.detailedVisits;
    
    if (period !== 'lifetime') {
      const now = new Date();
      let cutoffDate;
      
      switch (period) {
        case 'today':
          cutoffDate = new Date(now);
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          cutoffDate = new Date(now);
          cutoffDate.setDate(cutoffDate.getDate() - 6);
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'month':
          cutoffDate = new Date(now);
          cutoffDate.setMonth(cutoffDate.getMonth() - 1);
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'year':
          cutoffDate = new Date(now);
          cutoffDate.setFullYear(cutoffDate.getFullYear() - 1);
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        default:
          cutoffDate = new Date(0);
      }
      
      filteredVisits = analytics.detailedVisits.filter(
        visit => new Date(visit.timestamp) >= cutoffDate
      );
    }
    
    // Calculate path-based visit counts and unique IP counts
    const pathCounts = {};
    const uniqueIPsPerPath = {};
    
    filteredVisits.forEach(visit => {
      pathCounts[visit.path] = (pathCounts[visit.path] || 0) + 1;
      
      if (!uniqueIPsPerPath[visit.path]) {
        uniqueIPsPerPath[visit.path] = new Set();
      }
      uniqueIPsPerPath[visit.path].add(visit.ip);
    });

    // Convert sets to counts
    const uniqueViewsByPath = {};
    Object.keys(uniqueIPsPerPath).forEach(path => {
      uniqueViewsByPath[path] = uniqueIPsPerPath[path].size;
    });

    // Calculate total unique IPs in the filtered period
    const totalUniqueIPs = new Set(filteredVisits.map(visit => visit.ip)).size;

    res.json({
      totalVisits: filteredVisits.length,
      totalUniqueViews: totalUniqueIPs,
      visitsByPath: pathCounts,
      uniqueViewsByPath: uniqueViewsByPath,
      period
    });
    
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// Get real IP addresses and visit counts (no geolocation)
app.get('/api/visitors', (req, res) => {
  try {
    const visitors = readVisitors();
    const analytics = readAnalytics();
    
    // Calculate separate user and admin visits
    const userVisits = analytics.detailedVisits.filter(v => !v.isAdmin);
    const adminVisits = analytics.detailedVisits.filter(v => v.isAdmin);
    
    // Calculate real-time visitor statistics
    const stats = {
      totalUniqueIPs: visitors.length,
      totalPageViews: analytics.detailedVisits.length,
      userPageViews: userVisits.length,
      adminPageViews: adminVisits.length,
      allVisitors: visitors
        .sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit))
        .map(v => ({
          ip: v.ip,
          firstVisit: v.firstVisit,
          lastVisit: v.lastVisit,
          visitCount: v.visitCount,
          userVisits: v.userVisits || 0,
          adminVisits: v.adminVisits || 0,
          userAgent: v.userAgent
        })),
      recentVisitors: visitors
        .sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit))
        .slice(0, 20)
        .map(v => ({
          ip: v.ip,
          lastVisit: v.lastVisit,
          visitCount: v.visitCount,
          userVisits: v.userVisits || 0,
          adminVisits: v.adminVisits || 0
        }))
    };
    
    res.json(stats);
    
  } catch (error) {
    console.error('Error getting visitors:', error);
    res.status(500).json({ error: 'Failed to get visitor data' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    server: 'SynapsLogic Analytics Server'
  });
});

// Serve static files from React build (for production)
const frontendPath = path.join(__dirname, '../website/dist');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
  
  // Handle React routing (SPA fallback)
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
} else {
  // Development mode - just show API info
  app.get('/', (req, res) => {
    res.json({
      message: 'SynapsLogic Analytics Server',
      status: 'running',
      endpoints: [
        'POST /api/analytics/visit - Record page visit',
        'GET /api/analytics?period=<period> - Get analytics data',
        'GET /api/visitors - Get visitor information',
        'GET /api/health - Health check'
      ]
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SynapsLogic Analytics Server running on port ${PORT}`);
  console.log(`📊 Analytics API available at http://localhost:${PORT}/api`);
  console.log(`🌍 Real-time IP Collection: ENABLED`);
  console.log(`📍 Geolocation: DISABLED (IP tracking only)`);
  console.log(`🔄 Visit logs will appear here...\n`);
});

export default app;