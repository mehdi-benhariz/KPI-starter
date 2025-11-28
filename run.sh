#!/bin/bash

set -e

echo "Starting Project Setup..."

if [ ! -f ".env" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo ".env file created. Please update it with your configuration."
fi

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing backend dependencies..."
pip install -r backend/requirements.txt

if [ ! -f "detections.sqlite" ]; then
    echo "Seeding database..."
    python seed_sqlite.py
else
    echo "Database already exists. Skipping seed."
fi

echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "Starting servers..."

cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID
    kill $FRONTEND_PID
    exit
}

trap cleanup SIGINT

BACKEND_HOST=${BACKEND_HOST:-0.0.0.0}
BACKEND_PORT=${BACKEND_PORT:-8000}

uvicorn backend.main:app --reload --host $BACKEND_HOST --port $BACKEND_PORT &
BACKEND_PID=$!
echo "Backend started on http://$BACKEND_HOST:$BACKEND_PORT (PID: $BACKEND_PID)"
cd frontend
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID)"
cd ..

echo "Application is running!"
echo "Backend: http://localhost:$BACKEND_PORT"
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop."

wait
