# 🚀 SynapsLogic - Vercel Deployment Guide

## 📋 **Prerequisites**

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

## 🏗️ **Project Structure for Deployment**

```
synapslogic-website/
├── website/                 # Frontend (React + Vite)
│   ├── vercel.json         # Vercel config for frontend
│   ├── .env.production     # Production environment variables
│   └── dist/               # Build output (generated)
├── server/                 # Backend API (Express.js)
│   ├── vercel.json         # Vercel config for serverless functions
│   ├── .env.production     # Server environment variables
│   └── server.js           # Main server file
├── deploy.bat              # Windows deployment script
└── deploy.sh               # Unix deployment script
```

## 🌐 **Deployment Steps**

### **Option 1: Automated Deployment (Recommended)**

**Windows:**
```cmd
deploy.bat
```

**macOS/Linux:**
```bash
chmod +x deploy.sh
./deploy.sh
```

### **Option 2: Manual Deployment**

#### **Step 1: Deploy Frontend**
```bash
cd website
npm install
npm run build
vercel --prod
```

#### **Step 2: Deploy Backend API**
```bash
cd ../server
vercel --prod
```

## ⚙️ **Environment Variables Configuration**

### **Frontend Environment Variables** (Add in Vercel Dashboard)

| Variable | Value | Description |
|----------|--------|-------------|
| `VITE_API_URL` | `https://your-api-domain.vercel.app` | Backend API URL |
| `VITE_NODE_ENV` | `production` | Environment mode |
| `VITE_ENABLE_ANALYTICS` | `true` | Enable analytics tracking |
| `VITE_ADMIN_SESSION_TIMEOUT` | `3600000` | Admin session timeout (1 hour) |
| `VITE_IP_SERVICE_PRIMARY` | `https://api.ipify.org?format=json` | Primary IP detection service |
| `VITE_IP_SERVICE_FALLBACK` | `https://httpbin.org/ip` | Fallback IP detection service |

### **Backend Environment Variables** (Add in Vercel Dashboard)

| Variable | Value | Description |
|----------|--------|-------------|
| `NODE_ENV` | `production` | Environment mode |
| `CORS_ORIGIN` | `https://your-frontend-domain.vercel.app` | Frontend domain for CORS |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Max requests per window |
| `HELMET_CSP_ENABLED` | `true` | Enable Content Security Policy |

## 🔗 **Post-Deployment Configuration**

### **1. Update CORS Settings**
After deployment, update the `CORS_ORIGIN` environment variable in your server deployment with your actual frontend domain.

### **2. Update API URLs**
Update the `VITE_API_URL` environment variable in your frontend deployment with your actual API domain.

### **3. Configure Custom Domains (Optional)**
- Go to your Vercel project settings
- Add custom domains in the "Domains" section
- Update DNS records as instructed

## 🏭 **Production Features**

### **Security Features:**
- ✅ Helmet.js security headers
- ✅ CORS protection
- ✅ Rate limiting (100 requests/15 minutes)
- ✅ Admin authentication with crypto-js
- ✅ Secure session management

### **Analytics Features:**
- ✅ Real-time IP tracking
- ✅ Visitor analytics
- ✅ Page view monitoring
- ✅ Admin dashboard with metrics
- ✅ Local data persistence

### **Performance Features:**
- ✅ Static asset caching (1 year)
- ✅ Vite build optimization
- ✅ Express.js serverless functions
- ✅ SPA routing support

## 🔧 **Vercel Configuration Details**

### **Frontend (vercel.json):**
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- SPA Routing: Enabled
- Static Asset Caching: 1 year

### **Backend (vercel.json):**
- Runtime: Node.js serverless functions
- Max Duration: 10 seconds
- Auto-scaling: Enabled

## 🐛 **Troubleshooting**

### **Common Issues:**

1. **CORS Errors:**
   - Ensure `CORS_ORIGIN` is set correctly in server environment
   - Check that frontend domain matches exactly

2. **API Connection Issues:**
   - Verify `VITE_API_URL` points to correct server domain
   - Check server deployment status

3. **Build Failures:**
   - Ensure all dependencies are in `package.json`
   - Check for TypeScript errors in build logs

4. **Admin Login Issues:**
   - Verify crypto-js is installed
   - Check browser console for authentication errors

## 📞 **Support**

If you encounter issues:
1. Check Vercel deployment logs
2. Verify environment variables are set correctly
3. Test locally with production build: `npm run build && npm run preview`

## 🎯 **Admin Access**

**Production Admin URL:** `https://your-domain.vercel.app/admin`

**Credentials:**
- Username: `admin`
- Password: `SynapsLogic@2025!`

---

## 🌟 **Deployment Checklist**

- [ ] Install Vercel CLI
- [ ] Login to Vercel account
- [ ] Run deployment script or manual deployment
- [ ] Configure environment variables in Vercel dashboard
- [ ] Update CORS and API URLs with actual domains
- [ ] Test admin login functionality
- [ ] Verify analytics tracking
- [ ] Configure custom domains (optional)
- [ ] Set up monitoring and alerts (optional)

**Happy Deploying! 🚀**