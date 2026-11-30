"""
Restaurant Management API - Enterprise Edition
Built with FastAPI and SQLite.
No Docker required, zero external credentials or API keys.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from router import router
from datetime import datetime

# Initialize SQLite database and tables
init_db()

app = FastAPI(
    title="BistroOps - Enterprise Restaurant Management System",
    description="High-performance backend for dining tables, kitchen KDS, inventory, staff, CRM, and analytics.",
    version="2.0.0"
)

# Enable CORS for local Vite development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API endpoints
app.include_router(router, prefix="/api")

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "system": "BistroOps Enterprise Backend",
        "version": "2.0.0",
        "timestamp": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
