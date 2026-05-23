"""Enquiry management endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import uuid

from app.database import get_db
from app.models import Enquiry, EnquiryEvent, FollowUp, EnquiryStatus, ChannelType
from app.schemas import (
    EnquiryCreate,
    EnquiryResponse,
    JobResponse,
    FollowUpCreate,
    FollowUpResponse,
    EscalationRequest,
    EnquiryHistory,
    EnquiryHistoryEvent,
)
from app.tasks import process_enquiry_task
from app.logger import setup_logger

router = APIRouter(prefix="/enquiry", tags=["enquiries"])
logger = setup_logger(__name__)


@router.post(
    "",
    response_model=JobResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Create a new enquiry",
    description="Accept a customer enquiry and return a job ID for async processing",
)
async def create_enquiry(
    enquiry: EnquiryCreate,
    db: Session = Depends(get_db),
) -> JobResponse:
    """
    Create a new customer enquiry.
    
    The enquiry is created immediately and assigned a job ID.
    Async processing (SOP matching, response generation) happens in the background.
    
    - **channel**: Communication channel (whatsapp, email, call)
    - **customer_name**: Name of the customer
    - **message**: The enquiry message
    """
    try:
        # Generate unique ID
        enquiry_id = f"enq_{uuid.uuid4().hex[:12]}"
        
        # Create enquiry record
        new_enquiry = Enquiry(
            id=enquiry_id,
            customer_name=enquiry.customer_name,
            channel=enquiry.channel,
            message=enquiry.message,
            status=EnquiryStatus.NEW,
        )
        
        # Create creation event
        creation_event = EnquiryEvent(
            enquiry_id=enquiry_id,
            event_type="created",
            details=f"Enquiry created via {enquiry.channel.value}",
        )
        
        db.add(new_enquiry)
        db.add(creation_event)
        db.commit()
        
        logger.info(
            "Enquiry created",
            extra_fields={
                "enquiry_id": enquiry_id,
                "channel": enquiry.channel.value,
                "customer": enquiry.customer_name,
            }
        )
        
        # Trigger async task
        task = process_enquiry_task.delay(enquiry_id)
        
        logger.info(
            "Async task triggered",
            extra_fields={
                "enquiry_id": enquiry_id,
                "task_id": task.id,
            }
        )
        
        return JobResponse(
            job_id=enquiry_id,
            status="created",
            message=f"Enquiry created. Processing started with job ID: {enquiry_id}",
        )
        
    except Exception as e:
        logger.error(f"Error creating enquiry: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create enquiry",
        )


@router.post(
    "/{id}/follow-up",
    response_model=FollowUpResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Schedule a follow-up",
    description="Schedule a follow-up for an open enquiry",
)
async def schedule_follow_up(
    id: str,
    follow_up: FollowUpCreate,
    db: Session = Depends(get_db),
) -> FollowUpResponse:
    """
    Schedule a follow-up for an enquiry.
    
    - **id**: Enquiry ID
    - **delay_minutes**: Minutes until follow-up
    - **message_template**: Optional message to send
    """
    try:
        # Verify enquiry exists
        enquiry = db.query(Enquiry).filter(Enquiry.id == id).first()
        if not enquiry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Enquiry {id} not found",
            )
        
        # Create follow-up
        follow_up_id = f"fup_{uuid.uuid4().hex[:12]}"
        scheduled_at = datetime.utcnow() + timedelta(minutes=follow_up.delay_minutes)
        
        new_follow_up = FollowUp(
            id=follow_up_id,
            enquiry_id=id,
            delay_minutes=follow_up.delay_minutes,
            message_template=follow_up.message_template,
            scheduled_at=scheduled_at,
        )
        
        # Log event
        event = EnquiryEvent(
            enquiry_id=id,
            event_type="follow_up_scheduled",
            details=f"Follow-up scheduled in {follow_up.delay_minutes} minutes",
        )
        
        db.add(new_follow_up)
        db.add(event)
        db.commit()
        
        logger.info(
            "Follow-up scheduled",
            extra_fields={
                "enquiry_id": id,
                "follow_up_id": follow_up_id,
                "delay_minutes": follow_up.delay_minutes,
            }
        )
        
        return FollowUpResponse(
            id=new_follow_up.id,
            enquiry_id=new_follow_up.enquiry_id,
            delay_minutes=new_follow_up.delay_minutes,
            message_template=new_follow_up.message_template,
            scheduled_at=new_follow_up.scheduled_at.isoformat(),
            completed=new_follow_up.completed,
            created_at=new_follow_up.created_at.isoformat(),
            updated_at=new_follow_up.updated_at.isoformat(),
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error scheduling follow-up: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to schedule follow-up",
        )


@router.post(
    "/{id}/escalate",
    response_model=EnquiryResponse,
    status_code=status.HTTP_200_OK,
    summary="Escalate an enquiry",
    description="Mark an enquiry as escalated to a human agent",
)
async def escalate_enquiry(
    id: str,
    escalation: EscalationRequest,
    db: Session = Depends(get_db),
) -> EnquiryResponse:
    """
    Escalate an enquiry to a human agent.
    
    - **id**: Enquiry ID
    - **reason**: Reason for escalation
    """
    try:
        # Get enquiry
        enquiry = db.query(Enquiry).filter(Enquiry.id == id).first()
        if not enquiry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Enquiry {id} not found",
            )
        
        # Update status
        enquiry.status = EnquiryStatus.ESCALATED
        enquiry.is_escalated = True
        enquiry.escalation_reason = escalation.reason
        enquiry.updated_at = datetime.utcnow()
        
        # Log event
        event = EnquiryEvent(
            enquiry_id=id,
            event_type="escalated",
            details=f"Manually escalated: {escalation.reason}",
        )
        
        db.add(enquiry)
        db.add(event)
        db.commit()
        
        logger.info(
            "Enquiry escalated",
            extra_fields={
                "enquiry_id": id,
                "reason": escalation.reason,
            }
        )
        
        return EnquiryResponse(
            id=enquiry.id,
            customer_name=enquiry.customer_name,
            channel=enquiry.channel.value,
            message=enquiry.message,
            status=enquiry.status.value,
            matched_sop=enquiry.matched_sop.value if enquiry.matched_sop else None,
            suggested_response=enquiry.suggested_response,
            escalation_reason=enquiry.escalation_reason,
            is_escalated=enquiry.is_escalated,
            created_at=enquiry.created_at.isoformat(),
            updated_at=enquiry.updated_at.isoformat(),
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error escalating enquiry: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to escalate enquiry",
        )


@router.get(
    "/{id}/history",
    response_model=EnquiryHistory,
    status_code=status.HTTP_200_OK,
    summary="Get enquiry history",
    description="Return the full conversation history and status timeline for an enquiry",
)
async def get_enquiry_history(
    id: str,
    db: Session = Depends(get_db),
) -> EnquiryHistory:
    """
    Get the complete history for an enquiry, including all events and follow-ups.
    
    - **id**: Enquiry ID
    """
    try:
        # Get enquiry
        enquiry = db.query(Enquiry).filter(Enquiry.id == id).first()
        if not enquiry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Enquiry {id} not found",
            )
        
        # Get events
        events = db.query(EnquiryEvent).filter(
            EnquiryEvent.enquiry_id == id
        ).order_by(EnquiryEvent.created_at).all()
        
        # Get follow-ups
        follow_ups = db.query(FollowUp).filter(
            FollowUp.enquiry_id == id
        ).order_by(FollowUp.scheduled_at).all()
        
        # Build response
        history_events = [
            EnquiryHistoryEvent(
                event_type=event.event_type,
                details=event.details,
                timestamp=event.created_at.isoformat(),
            )
            for event in events
        ]
        
        follow_up_responses = [
            FollowUpResponse(
                id=fup.id,
                enquiry_id=fup.enquiry_id,
                delay_minutes=fup.delay_minutes,
                message_template=fup.message_template,
                scheduled_at=fup.scheduled_at.isoformat(),
                completed=fup.completed,
                created_at=fup.created_at.isoformat(),
                updated_at=fup.updated_at.isoformat(),
            )
            for fup in follow_ups
        ]
        
        logger.info(
            "Enquiry history retrieved",
            extra_fields={
                "enquiry_id": id,
                "event_count": len(history_events),
            }
        )
        
        return EnquiryHistory(
            enquiry=EnquiryResponse(
                id=enquiry.id,
                customer_name=enquiry.customer_name,
                channel=enquiry.channel.value,
                message=enquiry.message,
                status=enquiry.status.value,
                matched_sop=enquiry.matched_sop.value if enquiry.matched_sop else None,
                suggested_response=enquiry.suggested_response,
                escalation_reason=enquiry.escalation_reason,
                is_escalated=enquiry.is_escalated,
                created_at=enquiry.created_at.isoformat(),
                updated_at=enquiry.updated_at.isoformat(),
            ),
            events=history_events,
            follow_ups=follow_up_responses,
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving enquiry history: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve enquiry history",
        )
