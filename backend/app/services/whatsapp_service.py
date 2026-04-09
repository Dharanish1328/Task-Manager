import requests
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

def send_whatsapp(to_phone: str, message: str) -> bool:
    """Send WhatsApp message using Twilio API"""
    try:
        if not settings.TWILIO_ACCOUNT_SID:
            logger.warning("Twilio not configured, simulating WhatsApp message")
            print(f"\n[WHATSAPP SIMULATED] To: {to_phone}\nMessage: {message}\n")
            return True
        
        # Twilio API implementation
        from twilio.rest import Client
        
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        
        message = client.messages.create(
            body=message,
            from_=f'whatsapp:{settings.TWILIO_WHATSAPP_NUMBER}',
            to=f'whatsapp:{to_phone}'
        )
        
        logger.info(f"WhatsApp sent to {to_phone}, SID: {message.sid}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send WhatsApp: {e}")
        # For demo, simulate success
        print(f"\n[WHATSAPP SIMULATED] To: {to_phone}\nMessage: {message}\n")
        return False

def send_whatsapp_template(to_phone: str, template_name: str, variables: dict) -> bool:
    """Send WhatsApp template message"""
    try:
        # Template implementation
        templates = {
            "task_overdue": "Your task is overdue by {days} days. Please complete it.",
            "task_reminder": "Reminder: Task due tomorrow: {lesson_name}"
        }
        
        message = templates.get(template_name, "").format(**variables)
        return send_whatsapp(to_phone, message)
        
    except Exception as e:
        logger.error(f"Failed to send WhatsApp template: {e}")
        return False