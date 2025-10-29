#!/bin/bash

echo "🚀 Starting SynapsLogic Analytics Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

# Navigate to server directory
cd "$(dirname "$0")"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing server dependencies..."
    npm install
fi

# Create data directory if it doesn't exist
if [ ! -d "data" ]; then
    echo "📁 Creating data directory..."
    mkdir -p data
fi

# Start the server
echo "🌍 Starting server on port 3001..."
echo "📊 Analytics API will be available at http://localhost:3001/api"
echo "🔍 IP Collection: ENABLED"
echo "📍 Geolocation: ENABLED"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

npm start