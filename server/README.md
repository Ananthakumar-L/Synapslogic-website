# SynapsLogic Analytics Server Setup

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### 1. Install Server Dependencies
```bash
cd server
npm install
```

### 2. Start the Analytics Server
```bash
# On Windows
./start.bat

# On macOS/Linux
./start.sh

# Or manually
npm start
```

### 3. Start the Frontend (separate terminal)
```bash
cd ../website
npm run dev
```

## 📊 Features

### ✅ What's Included:
- **Real IP Address Collection** - Captures visitor's actual IP addresses
- **Geolocation Data** - Country, city, region, ISP information
- **Visitor Tracking** - Unique visitors vs total page views
- **Time-based Analytics** - Today, This Week, This Month, This Year, Lifetime
- **Geographic Analytics** - Top countries and cities
- **Recent Visitor Activity** - Latest visitor information
- **Fallback Analytics** - Works offline with localStorage
- **Version Control** - Website version management with rollback

### 🌍 Server Endpoints:
- `POST /api/analytics/visit` - Record page visit with IP
- `GET /api/analytics?period=<period>` - Get analytics data
- `GET /api/visitors` - Get visitor demographics
- `GET /api/health` - Server health check

## 🔧 Configuration

### Environment Variables (.env)
```env
PORT=3001
NODE_ENV=development
CORS_ORIGINS=http://localhost:8080,http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment
The frontend automatically detects:
- Development: `http://localhost:3001/api`
- Production: Configure in `vite.config.ts`

## 📁 Data Storage

### Server Data (JSON files in `/server/data/`):
- `analytics.json` - Page visit data with IP addresses
- `visitors.json` - Unique visitor information

### Frontend Fallback:
- localStorage for offline analytics

## 🔒 Security Features

- **Helmet.js** - Security headers
- **CORS Protection** - Configurable origins
- **Rate Limiting** - Prevents abuse
- **Input Validation** - Sanitized requests

## 🌐 Geolocation Service

Uses **ip-api.com** (free tier):
- 1000 requests/hour limit
- No API key required
- Provides: Country, City, Region, ISP, Timezone

## 📈 Analytics Dashboard

Access the admin panel at: `http://localhost:8080/admin`

### New Features:
- **Visitor Analytics Card** - Shows server status and visitor data
- **Geographic Breakdown** - Top countries and cities
- **Recent Visitors** - Latest visitor activity
- **Server Status Indicator** - Online/Offline status

## 🚀 Production Deployment

### 1. Build Frontend
```bash
cd website
npm run build
```

### 2. Update Production URLs
Edit `vite.config.ts`:
```typescript
'import.meta.env.VITE_API_URL': JSON.stringify(
  'https://your-domain.com/api' // Your production API URL
)
```

### 3. Deploy Server
- Upload `/server/` folder to your server
- Set environment variables
- Run `npm start`

### 4. Static File Serving
The Express server automatically serves the built React app from `/website/dist/`

## 🛠️ Troubleshooting

### Server Won't Start
1. Check Node.js version: `node --version` (requires 18+)
2. Install dependencies: `npm install`
3. Check port availability: Default is 3001

### Analytics Not Working
1. Check server status in admin panel
2. Verify CORS configuration
3. Check browser console for errors
4. Fallback analytics use localStorage

### Geolocation Issues
- Local IPs (127.0.0.1, 192.168.x.x) show as "Local"
- Rate limits may apply for high traffic
- Service occasionally unavailable

## 📊 Data Privacy

### IP Address Handling:
- IPs are stored server-side for analytics
- Used for geolocation and unique visitor tracking
- Consider GDPR compliance for EU visitors
- Implement privacy policy as needed

### User Consent:
Consider adding cookie/privacy consent banner for compliance with:
- GDPR (EU)
- CCPA (California)
- Other regional privacy laws

## 🔄 Backup & Migration

### Backup Analytics Data:
```bash
cp server/data/analytics.json backup/
cp server/data/visitors.json backup/
```

### Migration:
Copy JSON files to new server's `/data/` directory

## 🎯 Next Steps

Potential enhancements:
- Database integration (PostgreSQL, MongoDB)
- Real-time analytics dashboard
- User session tracking
- Heatmap integration
- A/B testing capabilities
- Email notifications for traffic spikes