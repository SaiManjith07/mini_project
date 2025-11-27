#!/bin/bash

# Vercel Deployment Script for Bizzen Analytics
# This script helps deploy your project to Vercel

echo "🚀 Starting Vercel Deployment for Bizzen Analytics..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the bizzen-analytics directory."
    exit 1
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please log in to Vercel..."
    vercel login
fi

echo "🔧 Building project..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "🚀 Deploying to Vercel..."
    vercel --prod
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi

echo "🎉 Deployment complete!"
echo "📝 Don't forget to set environment variables in your Vercel dashboard if needed."








