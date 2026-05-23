#!/bin/bash
# Run Celery Worker for Closira

set -e

echo "🐋 Starting Celery Worker"

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example"
    cp .env.example .env
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip install -q -r requirements.txt

echo "👷 Starting Celery worker..."
python -m celery -A app.tasks.celery_tasks worker --loglevel=info --concurrency=2
