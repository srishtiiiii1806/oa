"""Main FastAPI application."""

from fastapi import FastAPI
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database import Base, engine
from app.routes import enquiries, health
from app.logger import setup_logger

logger = setup_logger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Manage FastAPI application lifecycle.
    """
    # Startup
    logger.info("Starting Closira API")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified")
    yield
    # Shutdown
    logger.info("Shutting down Closira API")


# Create FastAPI app
app = FastAPI(
    title=settings.api_title,
    version=settings.api_version,
    description=settings.api_description,
    lifespan=lifespan,
)


# Include routers
app.include_router(enquiries.router)
app.include_router(health.router)


@app.get("/", tags=["root"])
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to Closira Enquiry API",
        "docs": "/docs",
        "version": settings.api_version,
    }
