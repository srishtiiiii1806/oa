"""API endpoint tests."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.models import Enquiry, EnquiryStatus, ChannelType

# Create test database
SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db():
    """Create test database."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    """Create test client."""
    def override_get_db():
        try:
            db_session = TestingSessionLocal()
            yield db_session
        finally:
            db_session.close()
    
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


class TestEnquiryEndpoints:
    """Test enquiry endpoints."""
    
    def test_create_enquiry(self, client):
        """Test creating an enquiry."""
        response = client.post(
            "/enquiry",
            json={
                "channel": "whatsapp",
                "customer_name": "John Doe",
                "message": "I want to book an appointment",
            }
        )
        
        assert response.status_code == 202
        data = response.json()
        assert "job_id" in data
        assert data["status"] == "created"
        assert "enq_" in data["job_id"]
    
    def test_create_enquiry_invalid_channel(self, client):
        """Test creating enquiry with invalid channel."""
        response = client.post(
            "/enquiry",
            json={
                "channel": "invalid",
                "customer_name": "John Doe",
                "message": "Test message",
            }
        )
        
        assert response.status_code == 422  # Validation error
    
    def test_create_enquiry_missing_fields(self, client):
        """Test creating enquiry with missing fields."""
        response = client.post(
            "/enquiry",
            json={
                "channel": "whatsapp",
            }
        )
        
        assert response.status_code == 422
    
    def test_health_check(self, client):
        """Test health endpoint."""
        response = client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["database"] == "connected"
        assert "timestamp" in data
        assert data["version"] == "1.0.0"
    
    def test_escalate_nonexistent_enquiry(self, client):
        """Test escalating non-existent enquiry."""
        response = client.post(
            "/enquiry/nonexistent/escalate",
            json={
                "reason": "Test escalation",
            }
        )
        
        assert response.status_code == 404
    
    def test_schedule_follow_up_nonexistent_enquiry(self, client):
        """Test scheduling follow-up for non-existent enquiry."""
        response = client.post(
            "/enquiry/nonexistent/follow-up",
            json={
                "delay_minutes": 30,
            }
        )
        
        assert response.status_code == 404


class TestHealthEndpoint:
    """Test health endpoint."""
    
    def test_health_endpoint_exists(self, client):
        """Test that health endpoint is accessible."""
        response = client.get("/health")
        assert response.status_code == 200
    
    def test_health_response_schema(self, client):
        """Test health response schema."""
        response = client.get("/health")
        data = response.json()
        
        required_fields = ["status", "database", "timestamp", "version"]
        for field in required_fields:
            assert field in data


class TestSOPMatcher:
    """Test SOP matching logic."""
    
    def test_booking_sop_match(self):
        """Test booking SOP matching."""
        from app.services.sop_matcher import SOPMatcher
        
        message = "I would like to book an appointment"
        sop, response = SOPMatcher.match(message, "John")
        
        assert sop is not None
        assert "booking" in response.lower()
    
    def test_pricing_sop_match(self):
        """Test pricing SOP matching."""
        from app.services.sop_matcher import SOPMatcher
        
        message = "What is your pricing?"
        sop, response = SOPMatcher.match(message, "Jane")
        
        assert sop is not None
        assert "pricing" in response.lower()
    
    def test_complaint_sop_match(self):
        """Test complaint SOP matching."""
        from app.services.sop_matcher import SOPMatcher
        
        message = "I have a complaint about your service"
        sop, response = SOPMatcher.match(message, "Bob")
        
        assert sop is not None
        assert "apologize" in response.lower()
    
    def test_no_sop_match(self):
        """Test when no SOP matches."""
        from app.services.sop_matcher import SOPMatcher
        
        message = "xyz abc def ghi jkl"
        sop, response = SOPMatcher.match(message, "Alice")
        
        assert sop is None
        assert response is None
