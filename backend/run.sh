#!/bin/bash
# Run Closira Backend

set -e

echo "🚀 Starting Closira Backend"

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example"
    cp .env.example .env
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip install -q -r requirements.txt

# Create database
echo "🗄️  Creating database..."
python << 'EOF'
from app.database import Base, engine
Base.metadata.create_all(bind=engine)
print("✓ Database created/verified")
EOF

# Run migrations if needed
echo "✓ Database ready"

# Start API server
echo "🌐 Starting API server on http://localhost:8000"
echo "📖 API documentation: http://localhost:8000/docs"
echo ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
