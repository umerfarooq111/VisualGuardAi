"""
VisualGuard AI - Main FastAPI Application
=========================================

Entrypoint for the VisualGuard AI Backend API.
Configures FastAPI, mounts system and health routes, and attaches middleware.
"""

import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import init_db
from app.routes.processing import router as processing_router
from app.routes.results import router as results_router
from app.routes.system import router as system_router
from app.routes.videos import router as videos_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables and seed default user
    init_db()
    settings.ensure_storage_directories()
    yield


# Initialize FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="VisualGuard AI - AI-based Visual Privacy Protection System Backend API",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure Cross-Origin Resource Sharing (CORS) for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads and processed outputs
settings.ensure_storage_directories()
app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")
app.mount("/outputs", StaticFiles(directory=str(settings.OUTPUT_DIR)), name="outputs")

# Register routes
app.include_router(system_router)
app.include_router(videos_router)
app.include_router(processing_router)
app.include_router(results_router)


if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )

