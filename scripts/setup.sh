#!/bin/bash

# Crypto Dashboard Setup Script
echo "🚀 Setting up Crypto Dashboard..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env.local exists, if not create from example
if [ ! -f ".env.local" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        echo "📝 Created .env.local from .env.example"
        echo "   Please add your CoinGecko API key to .env.local"
    else
        echo "# CoinGecko API Configuration" > .env.local
        echo "NEXT_PUBLIC_COINGECKO_API_KEY=your_api_key_here" >> .env.local
        echo "📝 Created .env.local file"
        echo "   Please add your CoinGecko API key to .env.local"
    fi
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Get your free CoinGecko API key:"
echo "   👉 Visit: https://www.coingecko.com/en/developers/dashboard"
echo "   👉 Create account and get Demo API key"
echo "   👉 Add it to .env.local: NEXT_PUBLIC_COINGECKO_API_KEY=your_key"
echo ""
echo "2. Start the development server:"
echo "   👉 npm run dev"
echo ""
echo "3. Open your browser:"
echo "   👉 http://localhost:3000"
echo ""
echo "🌟 The app works without API key but may hit rate limits!"
echo "📚 For help: Check README.md or the documentation"