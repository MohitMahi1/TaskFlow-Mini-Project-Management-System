from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User, Project, ProjectMember, Task, ProjectStatus, UserRole
from schemas import (
    ProjectCreate, ProjectUpdate, ProjectResponse,
    ProjectDetailResponse, ProjectMemberResponse,
)
from dependencies import get_current_user, get_current_admin

router = APIRouter(prefix="/projects", tags=["Projects"])


def _build_project_response(project: Project) -> ProjectResponse:
    """Helper to construct a ProjectResponse from an ORM object."""
    return ProjectResponse(
        id=project.id,
        name=project.name,
        description=project.description,
        status=project.status.value if isinstance(project.status, ProjectStatus) else project.status,
        created_by=project.created_by,
        creator_name=project.creator.name,
        created_at=project.created_at,
        updated_at=project.updated_at,
        member_count=len(project.members),
        task_count=len(project.tasks),
    )


def _build_project_detail(project: Project) -> ProjectDetailResponse:
    """Helper to construct a ProjectDetailResponse from an ORM object."""
    members = [
        ProjectMemberResponse(
            id=pm.id,
            user_id=pm.user_id,
            user_name=pm.user.name,
            user_email=pm.user.email,
            joined_at=pm.joined_at,
        )
        for pm in project.members
    ]
    return ProjectDetailResponse(
        id=project.id,
        name=project.name,
        description=project.description,
        status=project.status.value if isinstance(project.status, ProjectStatus) else project.status,
        created_by=project.created_by,
        creator_name=project.creator.name,
        created_at=project.created_at,
        updated_at=project.updated_at,
        member_count=len(project.members),
        task_count=len(project.tasks),
        members=members,
    )


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    request: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Create a new project (admin only)."""
    project = Project(
        name=request.name,
        description=request.description,
        created_by=current_user.id,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return _build_project_response(project)


@router.get("/", response_model=list[ProjectResponse])
def get_all_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get all projects.
    - Admin sees all projects.
    - Member sees only projects they belong to.
    """
    if current_user.role == UserRole.admin:
        projects = db.query(Project).order_by(Project.created_at.desc()).all()
    else:
        projects = (
            db.query(Project)
            .join(ProjectMember, ProjectMember.project_id == Project.id)
            .filter(ProjectMember.user_id == current_user.id)
            .order_by(Project.created_at.desc())
            .all()
        )
    return [_build_project_response(p) for p in projects]


@router.get("/{project_id}", response_model=ProjectDetailResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get project details with members."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Members can only see their own projects
    if current_user.role == UserRole.member:
        is_member = db.query(ProjectMember).filter(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == current_user.id,
        ).first()
        if not is_member:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this project")

    return _build_project_detail(project)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    request: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Update a project (admin only)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    if request.name is not None:
        project.name = request.name
    if request.description is not None:
        project.description = request.description
    if request.status is not None:
        project.status = ProjectStatus(request.status)

    db.commit()
    db.refresh(project)
    return _build_project_response(project)


@router.delete("/{project_id}", status_code=status.HTTP_200_OK)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Delete a project and all related data (admin only)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    db.delete(project)
    db.commit()
    return {"detail": "Project deleted successfully"}


# ===================== Member Management =====================

@router.post("/{project_id}/members", status_code=status.HTTP_201_CREATED)
def add_member(
    project_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Add a member to a project (admin only)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Check if already a member
    existing = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id,
    ).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User is already a member")

    member = ProjectMember(project_id=project_id, user_id=user_id)
    db.add(member)
    db.commit()
    return {"detail": f"{user.name} added to project"}


@router.delete("/{project_id}/members/{user_id}", status_code=status.HTTP_200_OK)
def remove_member(
    project_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Remove a member from a project (admin only)."""
    membership = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id,
    ).first()
    if not membership:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Membership not found")

    # Also unassign any tasks in this project that were assigned to the removed member
    tasks = db.query(Task).filter(
        Task.project_id == project_id,
        Task.assigned_to == user_id,
    ).all()
    for task in tasks:
        task.assigned_to = None

    db.delete(membership)
    db.commit()
    return {"detail": "Member removed from project"}
