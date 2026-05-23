"""Health check endpoint."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import datetime

from app.database import get_db
from app.schemas import HealthResponse
from app.logger import setup_logger

router = APIRouter(tags=["health"])
logger = setup_logger(__name__)


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Health check",
    description="Return API status and database connectivity",
)
async def health_check(db: Session = Depends(get_db)) -> HealthResponse:
    """
    Check API and database health.
    
    Returns:
        - **status**: API status (healthy)
        - **database**: Database connectivity status (connected)
        - **timestamp**: Current timestamp
        - **version**: API version
    """
    try:
        # Test database connection
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        logger.error(f"Database health check failed: {str(e)}")
        db_status = "disconnected"
    
    return HealthResponse(
        status="healthy",
        database=db_status,
        timestamp=datetime.utcnow().isoformat(),
        version="1.0.0",
    )
