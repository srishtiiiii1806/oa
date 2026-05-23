"""Task definitions for async processing."""

from celery import Celery, Task
from app.config import get_settings
from app.database import SessionLocal
from app.models import Enquiry, EnquiryEvent, EnquiryStatus, ChannelType
from app.services.sop_matcher import SOPMatcher
from app.logger import setup_logger
import uuid

logger = setup_logger(__name__)

settings = get_settings()

# Initialize Celery app
celery_app = Celery("closira")
celery_app.conf.update(
    broker_url=settings.celery_broker_url,
    result_backend=settings.celery_result_backend,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
)


class CallbackTask(Task):
    """Task with callback on state change."""
    autoretry_for = (Exception,)
    retry_kwargs = {"max_retries": 3}
    retry_backoff = True


@celery_app.task(base=CallbackTask, bind=True, name="process_enquiry")
def process_enquiry_task(self, enquiry_id: str):
    """
    Process an enquiry: match to SOP, generate response, escalate if needed.
    
    Args:
        enquiry_id: ID of the enquiry to process
    """
    try:
        logger.info(f"Processing enquiry: {enquiry_id}")
        
        db = SessionLocal()
        enquiry = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()
        
        if not enquiry:
            logger.error(f"Enquiry not found: {enquiry_id}")
            return {"status": "error", "message": "Enquiry not found"}
        
        # Update status to processing
        enquiry.status = EnquiryStatus.PROCESSING
        db.add(enquiry)
        db.commit()
        
        logger.info(
            f"Status updated to processing",
            extra_fields={"enquiry_id": enquiry_id}
        )
        
        # Match to SOP
        matched_sop, suggested_response = SOPMatcher.match(enquiry.message, enquiry.customer_name)
        
        if matched_sop:
            # SOP matched
            enquiry.matched_sop = matched_sop
            enquiry.suggested_response = suggested_response
            enquiry.status = EnquiryStatus.QUALIFIED
            
            # Log event
            event = EnquiryEvent(
                enquiry_id=enquiry_id,
                event_type="sop_matched",
                details=f"Matched to {matched_sop.value} SOP",
            )
            db.add(event)
            
            logger.info(
                f"Enquiry qualified",
                extra_fields={
                    "enquiry_id": enquiry_id,
                    "sop": matched_sop.value,
                }
            )
        else:
            # No match - escalate
            enquiry.status = EnquiryStatus.ESCALATED
            enquiry.is_escalated = True
            enquiry.escalation_reason = "No matching SOP found - requires manual review"
            
            # Log event
            event = EnquiryEvent(
                enquiry_id=enquiry_id,
                event_type="escalated",
                details="No SOP match - escalated to human agent",
            )
            db.add(event)
            
            logger.info(
                f"Enquiry escalated",
                extra_fields={
                    "enquiry_id": enquiry_id,
                    "reason": "no_sop_match",
                }
            )
        
        enquiry.updated_at = enquiry.updated_at
        db.add(enquiry)
        db.commit()
        
        logger.info(f"Enquiry processing complete: {enquiry_id}")
        return {"status": "success", "enquiry_id": enquiry_id}
        
    except Exception as e:
        logger.error(
            f"Error processing enquiry",
            extra_fields={
                "enquiry_id": enquiry_id,
                "error": str(e),
            }
        )
        raise
    finally:
        db.close()
