#!/bin/bash
echo "🚀 Deploying SynapsLogic to Vercel..."
echo

echo "📦 Building website..."
cd website
npm install
npm run build
echo "✅ Website built successfully!"
echo

echo "🌐 Deploying to Vercel..."
vercel --prod
echo

echo "🔗 Deploying API server..."
cd ../server
vercel --prod
echo

echo "✅ Deployment completed!"
echo "📋 Remember to:"
echo "   1. Update CORS_ORIGIN in server environment variables"
echo "   2. Update VITE_API_URL in website environment variables"  
echo "   3. Configure custom domains if needed"