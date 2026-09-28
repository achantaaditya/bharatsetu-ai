"""
BharatSetu AI - Python SMS Provider Abstraction

Provides unified interface for SMS dispatch across multiple gateways:
- Fast2SMS (Indian Gateway)
- MSG91 (Indian Gateway)
- Twilio (Global Gateway)
- Mock Provider (Local development & Demo mode)
"""

import os
import logging
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional

logger = logging.getLogger("bharatsetu.sms")

class SmsProvider(ABC):
    @property
    @abstractmethod
    def name(self) -> str:
        pass

    @abstractmethod
    def send_otp(self, mobile: str, otp: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    def send_message(self, mobile: str, message: str) -> Dict[str, Any]:
        pass

class MockSmsProvider(SmsProvider):
    @property
    def name(self) -> str:
        return "mock"

    def send_otp(self, mobile: str, otp: str) -> Dict[str, Any]:
        # Never log plaintext OTP in production
        masked = mobile[:3] + " XXXXX XXXXX" if len(mobile) >= 10 else mobile
        logger.info(f"[SMS Mock Provider] Dispatched OTP to {masked}")
        return {"success": True, "message_id": "mock-sms-id", "provider": self.name}

    def send_message(self, mobile: str, message: str) -> Dict[str, Any]:
        return {"success": True, "message_id": "mock-sms-id", "provider": self.name}

class Fast2SmsProvider(SmsProvider):
    @property
    def name(self) -> str:
        return "fast2sms"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("SMS_API_KEY", "")

    def send_otp(self, mobile: str, otp: str) -> Dict[str, Any]:
        if not self.api_key:
            return {"success": False, "error": "Fast2SMS API key not configured"}
        clean_num = "".join(filter(str.isdigit, mobile))[-10:]
        try:
            import requests
            resp = requests.post(
                "https://www.fast2sms.com/dev/bulkV2",
                headers={"authorization": self.api_key, "Content-Type": "application/json"},
                json={"route": "otp", "variables_values": otp, "numbers": clean_num},
                timeout=5
            )
            data = resp.json()
            return {"success": data.get("return", False), "provider": self.name}
        except Exception as e:
            return {"success": False, "error": str(e), "provider": self.name}

    def send_message(self, mobile: str, message: str) -> Dict[str, Any]:
        clean_num = "".join(filter(str.isdigit, mobile))[-10:]
        try:
            import requests
            resp = requests.post(
                "https://www.fast2sms.com/dev/bulkV2",
                headers={"authorization": self.api_key, "Content-Type": "application/json"},
                json={"route": "q", "message": message, "language": "english", "numbers": clean_num},
                timeout=5
            )
            data = resp.json()
            return {"success": data.get("return", False), "provider": self.name}
        except Exception as e:
            return {"success": False, "error": str(e), "provider": self.name}

def get_sms_provider() -> SmsProvider:
    provider_type = os.getenv("SMS_PROVIDER", "mock").lower().strip()
    if provider_type == "fast2sms":
        return Fast2SmsProvider()
    return MockSmsProvider()
