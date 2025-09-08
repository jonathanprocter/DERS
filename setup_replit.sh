#!/bin/bash

echo "🚀 Setting up DERS project for Replit..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env.local from template if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "📝 Creating environment variables file..."
    cp .env.example .env.local
    echo "✓ Created .env.local from template"
else
    echo "✓ .env.local already exists"
fi

# Initialize SQLite database if needed
echo "🗄️ Setting up database..."
mkdir -p data
if [ ! -f "data/database.db" ]; then
    touch data/database.db
    echo "✓ Created SQLite database file"
else
    echo "✓ Database file already exists"
fi

# Build the project
echo "🔨 Building project..."
npm run build

echo "✅ Setup complete! You can now run:"
echo "   npm run dev    # For development"
echo "   npm start      # For production"
echo ""
echo "🌐 Your app will be available at the Replit preview URL"
