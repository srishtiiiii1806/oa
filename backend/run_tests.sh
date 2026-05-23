#!/bin/bash
# Run tests for Closira Backend

set -e

echo "🧪 Running Backend Tests"

# Install dependencies
echo "📦 Installing dependencies..."
pip install -q -r requirements.txt

# Run tests
echo "🏃 Running tests..."
pytest tests/ -v --tb=short

echo "✓ Tests completed"
