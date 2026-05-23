"""SOP matching service for classifying enquiries."""

from typing import Optional, Tuple
from app.models import SOPType
from app.logger import setup_logger

logger = setup_logger(__name__)


class SOPMatcher:
    """Service for matching enquiries to Standard Operating Procedures."""
    
    # SOP definitions with keywords
    SOP_DEFINITIONS = {
        SOPType.BOOKING: {
            "keywords": ["book", "appointment", "schedule", "slot", "booking", "reserve", "when"],
            "response": "Thank you for your interest in booking! I've noted your preferences. Let me check our available slots and get back to you shortly.",
        },
        SOPType.PRICING: {
            "keywords": ["price", "cost", "rate", "quote", "how much", "expensive", "cheap", "budget"],
            "response": "Thank you for your inquiry about pricing. Our pricing depends on your specific requirements. Could you provide more details about what you need?",
        },
        SOPType.COMPLAINT: {
            "keywords": ["complaint", "issue", "problem", "broken", "wrong", "unhappy", "disappointed", "bad", "poor"],
            "response": "I sincerely apologize for the inconvenience. I'm escalating this to our team immediately to resolve the issue as quickly as possible.",
        },
        SOPType.SUPPORT: {
            "keywords": ["help", "support", "assist", "how do i", "how to", "guide", "stuck", "can't", "unable"],
            "response": "I'm here to help! Could you tell me more about what you need assistance with? I'll do my best to resolve it or connect you with the right team.",
        },
    }
    
    @staticmethod
    def match(message: str, customer_name: str) -> Tuple[Optional[SOPType], Optional[str]]:
        """
        Match an enquiry message to a SOP.
        
        Args:
            message: The enquiry message
            customer_name: The customer name
            
        Returns:
            Tuple of (SOPType or None, suggested_response or None)
        """
        if not message:
            return None, None
        
        message_lower = message.lower()
        best_match = None
        highest_score = 0
        
        # Score each SOP based on keyword matches
        for sop_type, definition in SOPMatcher.SOP_DEFINITIONS.items():
            keywords = definition["keywords"]
            matches = sum(1 for keyword in keywords if keyword in message_lower)
            
            # Calculate match score
            score = matches / len(keywords) if keywords else 0
            
            if score > highest_score:
                highest_score = score
                best_match = (sop_type, definition["response"])
        
        # Only return match if confidence is above threshold (>= 50%)
        if highest_score >= 0.2:
            sop_type, response = best_match
            logger.info(
                f"SOP matched",
                extra_fields={
                    "message": message[:100],
                    "customer": customer_name,
                    "matched_sop": sop_type.value,
                    "confidence": highest_score,
                }
            )
            return sop_type, response
        
        logger.info(
            f"No SOP matched",
            extra_fields={
                "message": message[:100],
                "customer": customer_name,
            }
        )
        return None, None
