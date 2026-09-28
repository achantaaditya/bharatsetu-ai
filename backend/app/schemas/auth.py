from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime

class ProfileBase(BaseModel):
    state: Optional[str] = "Telangana"
    district: Optional[str] = "Hyderabad"
    pin_code: Optional[str] = None
    preferred_language: Optional[str] = "en"
    occupation: Optional[str] = None
    education_level: Optional[str] = None
    annual_income_range: Optional[str] = None
    social_category: Optional[str] = None
    is_farmer: Optional[bool] = False
    is_student: Optional[bool] = False
    is_differently_abled: Optional[bool] = False
    interests: Optional[str] = None

class ProfileUpdate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

class UserRegister(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)
    phone_number: Optional[str] = None
    role: Optional[str] = "CITIZEN"  # CITIZEN, OFFICER, ADMIN, SUPER_ADMIN
    state: Optional[str] = "Telangana"
    district: Optional[str] = "Hyderabad"
    preferred_language: Optional[str] = "en"
    is_farmer: Optional[bool] = False
    is_student: Optional[bool] = False

class UserLogin(BaseModel):
    email: str = Field(..., min_length=3)
    password: str

class TokenRefreshRequest(BaseModel):
    refresh_token: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: str
    full_name: str
    phone_number: Optional[str] = None
    role: Optional[str] = "CITIZEN"
    is_active: bool = True
    is_verified: bool
    created_at: datetime
    profile: Optional[ProfileResponse] = None

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse

class SendOTPRequest(BaseModel):
    mobile: str = Field(..., description="Indian mobile number with or without +91")

class SendOTPResponse(BaseModel):
    success: bool
    message: str
    expiresIn: int
    resendAfter: int
    isDemoMode: Optional[bool] = False

class VerifyOTPRequest(BaseModel):
    mobile: str = Field(..., description="Indian mobile number")
    otp: str = Field(..., min_length=6, max_length=6, description="6-digit verification code")
    full_name: Optional[str] = None
    email: Optional[str] = None
    state: Optional[str] = "Telangana"
    district: Optional[str] = "Hyderabad"
    preferred_language: Optional[str] = "en"
    citizen_category: Optional[str] = "General Citizen"

class ResendOTPRequest(BaseModel):
    mobile: str = Field(..., description="Indian mobile number")
