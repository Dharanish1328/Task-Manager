import requests
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

def trigger_ivr(to_phone: str, message: str) -> bool:
    """Trigger IVR call using Twilio Voice API"""
    try:
        if not settings.TWILIO_ACCOUNT_SID:
            logger.warning("Twilio not configured, simulating IVR call")
            print(f"\n[IVR SIMULATED] Calling: {to_phone}\nMessage: {message}\n")
            return True
        
        # Twilio Voice implementation
        from twilio.rest import Client
        from twilio.twiml.voice_response import VoiceResponse, Say
        
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        
        # Create TwiML for the call
        response = VoiceResponse()
        response.say(message, voice='alice', language='en-US')
        
        # Make the call
        call = client.calls.create(
            twiml=str(response),
            to=to_phone,
            from_=settings.TWILIO_PHONE_NUMBER
        )
        
        logger.info(f"IVR call initiated to {to_phone}, SID: {call.sid}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to trigger IVR: {e}")
        # For demo, simulate success
        print(f"\n[IVR SIMULATED] Calling: {to_phone}\nMessage: {message}\n")
        return False

def trigger_ivr_with_menu(to_phone: str, task_details: dict) -> bool:
    """Trigger IVR with interactive menu"""
    try:
        from twilio.rest import Client
        from twilio.twiml.voice_response import VoiceResponse, Gather, Say
        
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        
        response = VoiceResponse()
        
        # Greeting
        response.say(
            f"Hello, this is an automated reminder from AI Video Task Management System. "
            f"Your task for lesson {task_details.get('lesson_name')} is overdue by "
            f"{task_details.get('days_overdue')} days.",
            voice='alice'
        )
        
        # Menu options
        gather = Gather(num_digits=1, action='/ivr-response', method='POST')
        gather.say(
            "Press 1 to confirm you'll complete it today. "
            "Press 2 to request extension. "
            "Press 3 to speak to admin.",
            voice='alice'
        )
        response.append(gather)
        
        # If no input
        response.say("We didn't receive any input. Goodbye.", voice='alice')
        
        call = client.calls.create(
            twiml=str(response),
            to=to_phone,
            from_=settings.TWILIO_PHONE_NUMBER
        )
        
        logger.info(f"IVR menu call initiated to {to_phone}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to trigger IVR menu: {e}")
        return False