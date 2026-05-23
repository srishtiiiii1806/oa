from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Integer, Enum as SQLEnum, Boolean, ForeignKey
from sqlalchemy.orm import relationship
import enum
from app.database import Base


class ChannelType(str, enum.Enum):
    """Supported communication channels."""
    WHATSAPP = "whatsapp"
    EMAIL = "email"
    CALL = "call"


class EnquiryStatus(str, enum.Enum):
    """Status of an enquiry."""
    NEW = "new"
    PROCESSING = "processing"
    QUALIFIED = "qualified"
    ESCALATED = "escalated"
    RESOLVED = "resolved"


class SOPType(str, enum.Enum):
    """Standard Operating Procedures."""
    BOOKING = "booking"
    PRICING = "pricing"
    COMPLAINT = "complaint"
    SUPPORT = "support"
    OTHER = "other"


class Enquiry(Base):
    """Enquiry model - represents a customer enquiry."""
    __tablename__ = "enquiries"
    
    id = Column(String, primary_key=True, index=True)
    customer_name = Column(String, index=True)
    channel = Column(SQLEnum(ChannelType), index=True)
    message = Column(Text)
    status = Column(SQLEnum(EnquiryStatus), default=EnquiryStatus.NEW, index=True)
    
    # SOP matching
    matched_sop = Column(SQLEnum(SOPType), nullable=True)
    suggested_response = Column(Text, nullable=True)
    
    # Escalation details
    escalation_reason = Column(Text, nullable=True)
    is_escalated = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    events = relationship("EnquiryEvent", back_populates="enquiry", cascade="all, delete-orphan")
    follow_ups = relationship("FollowUp", back_populates="enquiry", cascade="all, delete-orphan")
    
    def to_dict(self):
        """Convert to dictionary representation."""
        return {
            "id": self.id,
            "customer_name": self.customer_name,
            "channel": self.channel.value,
            "message": self.message,
            "status": self.status.value,
            "matched_sop": self.matched_sop.value if self.matched_sop else None,
            "suggested_response": self.suggested_response,
            "escalation_reason": self.escalation_reason,
            "is_escalated": self.is_escalated,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class EnquiryEvent(Base):
    """Event log for enquiry status changes."""
    __tablename__ = "enquiry_events"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    enquiry_id = Column(String, ForeignKey("enquiries.id"), index=True)
    event_type = Column(String)  # e.g., "created", "sop_matched", "escalated", "follow_up_scheduled"
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relations
    enquiry = relationship("Enquiry", back_populates="events")


class FollowUp(Base):
    """Follow-up task for an enquiry."""
    __tablename__ = "follow_ups"
    
    id = Column(String, primary_key=True, index=True)
    enquiry_id = Column(String, ForeignKey("enquiries.id"), index=True)
    delay_minutes = Column(Integer)
    message_template = Column(Text, nullable=True)
    scheduled_at = Column(DateTime, index=True)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relations
    enquiry = relationship("Enquiry", back_populates="follow_ups")
    
    def to_dict(self):
        """Convert to dictionary representation."""
        return {
            "id": self.id,
            "enquiry_id": self.enquiry_id,
            "delay_minutes": self.delay_minutes,
            "message_template": self.message_template,
            "scheduled_at": self.scheduled_at.isoformat() if self.scheduled_at else None,
            "completed": self.completed,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
