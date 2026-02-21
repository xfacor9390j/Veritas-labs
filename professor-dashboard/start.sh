#!/bin/bash

echo "🚀 Setting up Professor Submissions Dashboard..."
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation complete!"
    echo ""
    echo "🎉 Starting development server..."
    echo ""
    npm run dev
else
    echo ""
    echo "❌ Installation failed. Please check the errors above."
    exit 1
fi
