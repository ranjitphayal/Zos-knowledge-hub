from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StrictInt


class UserResponse(BaseModel):
    id: int
    email: str | None
    full_name: str
    avatar_url: str | None

    model_config = ConfigDict(from_attributes=True)


class AuthCodeExchange(BaseModel):
    code: str = Field(min_length=32, max_length=128)


class EmailRegistration(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=160)
    password: str = Field(min_length=12, max_length=128)


class EmailLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class EmailAddressRequest(BaseModel):
    email: EmailStr


class EmailTokenRequest(BaseModel):
    token: str = Field(min_length=32, max_length=128)


class PasswordResetRequest(EmailTokenRequest):
    password: str = Field(min_length=12, max_length=128)


class QuizSubmission(BaseModel):
    answers: dict[str, StrictInt] = Field(min_length=1, max_length=10)


class CommunityQuestionCreate(BaseModel):
    title: str = Field(min_length=8, max_length=180)
    body: str = Field(min_length=10, max_length=5000)
    category: Literal["zos", "storage", "networking", "cobol-jcl", "security", "other"] = "other"


class CommunityCommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=3000)
    parent_id: StrictInt | None = None
