from datetime import date, datetime
from typing import Optional, Literal, List

from pydantic import BaseModel, EmailStr, Field


# ===================== Auth Schemas =====================

class SignupRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: Literal["admin", "member"]


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    user_id: int


# ===================== User Schemas =====================

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ===================== Project Schemas =====================

class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = None
    status: Optional[Literal["active", "completed", "archived"]] = None


class ProjectMemberResponse(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    joined_at: datetime

    model_config = {"from_attributes": True}


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    status: str
    created_by: int
    creator_name: str
    created_at: datetime
    updated_at: datetime
    member_count: int
    task_count: int

    model_config = {"from_attributes": True}


class ProjectDetailResponse(ProjectResponse):
    members: List[ProjectMemberResponse] = []

    model_config = {"from_attributes": True}


# ===================== Task Schemas =====================

class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    project_id: int
    assigned_to: Optional[int] = None
    priority: Literal["low", "medium", "high", "urgent"] = "medium"
    due_date: Optional[datetime] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    status: Optional[Literal["todo", "in_progress", "done"]] = None
    priority: Optional[Literal["low", "medium", "high", "urgent"]] = None
    due_date: Optional[datetime] = None


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    project_id: int
    project_name: str
    assigned_to: Optional[int] = None
    assignee_name: Optional[str] = None
    created_by: int
    creator_name: str
    status: str
    priority: str
    due_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ===================== Dashboard Schemas =====================

class DashboardStats(BaseModel):
    total_projects: int
    total_tasks: int
    tasks_todo: int
    tasks_in_progress: int
    tasks_done: int
    overdue_tasks: int
    total_members: int


class MemberStats(BaseModel):
    user: UserResponse
    total_tasks: int
    tasks_done: int
    tasks_in_progress: int
    tasks_overdue: int
