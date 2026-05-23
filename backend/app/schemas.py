from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from app.models import ChannelType, EnquiryStatus, SOPType


class EnquiryCreate(BaseModel):
    """Schema for creating a new enquiry."""
    channel: ChannelType = Field(..., description="Communication channel (whatsapp, email, call)")
    customer_name: str = Field(..., min_length=1, max_length=100, description="Customer name")
    message: str = Field(..., min_length=1, max_length=5000, description="Enquiry message")


class FollowUpCreate(BaseModel):
    """Schema for scheduling a follow-up."""
    delay_minutes: int = Field(..., gt=0, description="Delay in minutes for follow-up")
    message_template: Optional[str] = Field(None, max_length=2000, description="Optional message template")


class EscalationRequest(BaseModel):
    """Schema for escalating an enquiry."""
    reason: str = Field(..., min_length=1, max_length=1000, description="Reason for escalation")


class EnquiryResponse(BaseModel):
    """Schema for enquiry responses."""
    id: str = Field(..., description="Unique enquiry ID")
    customer_name: str = Field(..., description="Customer name")
    channel: str = Field(..., description="Communication channel")
    message: str = Field(..., description="Original message")
    status: str = Field(..., description="Current status")
    matched_sop: Optional[str] = Field(None, description="Matched SOP type")
    suggested_response: Optional[str] = Field(None, description="AI-suggested response")
    escalation_reason: Optional[str] = Field(None, description="Reason for escalation if applicable")
    is_escalated: bool = Field(..., description="Whether escalated")
    created_at: str = Field(..., description="Creation timestamp")
    updated_at: str = Field(..., description="Last update timestamp")
    
    class Config:
        from_attributes = True


class FollowUpResponse(BaseModel):
    """Schema for follow-up responses."""
    id: str
    enquiry_id: str
    delay_minutes: int
    message_template: Optional[str] = None
    scheduled_at: str
    completed: bool
    created_at: str
    updated_at: str
    
    class Config:
        from_attributes = True


class EnquiryHistoryEvent(BaseModel):
    """Schema for history events."""
    event_type: str = Field(..., description="Type of event")
    details: Optional[str] = Field(None, description="Event details")
    timestamp: str = Field(..., description="Event timestamp")


class EnquiryHistory(BaseModel):
    """Schema for complete enquiry history."""
    enquiry: EnquiryResponse
    events: List[EnquiryHistoryEvent] = Field(default_factory=list, description="Status timeline events")
    follow_ups: List[FollowUpResponse] = Field(default_factory=list, description="Scheduled follow-ups")


class JobResponse(BaseModel):
    """Schema for async job response."""
    job_id: str = Field(..., description="Unique job ID for tracking")
    status: str = Field(default="created", description="Current status")
    message: str = Field(..., description="Status message")


class HealthResponse(BaseModel):
    """Schema for health check response."""
    status: str = Field(..., description="API status")
    database: str = Field(..., description="Database connectivity status")
    timestamp: str = Field(..., description="Check timestamp")
    version: str = Field(default="1.0.0", description="API version")
