#!/bin/bash
# Start script for Restaurant Management System

echo "=================================================="
echo " Starting BistroOps Restaurant Management System "
echo "=================================================="

# Function to cleanup child processes on exit
cleanup() {
    echo ""
    echo "Stopping servers..."
    kill $(jobs -p) 2>/dev/null
    exit
}
trap cleanup SIGINT SIGTERM

echo "Starting Backend on http://localhost:8000..."
cd "$(dirname "$0")/backend"
./venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

echo "Starting Frontend on http://localhost:5173..."
cd "../frontend"
npm run dev -- --host 127.0.0.1 --port 5173 &
FRONTEND_PID=$!

echo ""
echo "System ready!"
echo "• Frontend: http://localhost:5173"
echo "• Backend Docs: http://localhost:8000/docs"
echo "Press Ctrl+C to shut down all services."

wait
