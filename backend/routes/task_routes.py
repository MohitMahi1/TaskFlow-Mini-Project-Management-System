from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from database import get_db
from models import User, Project, ProjectMember, Task, TaskStatus, TaskPriority, UserRole
from schemas import TaskCreate, TaskUpdate, TaskResponse
from dependencies import get_current_user, get_current_admin

router = APIRouter(prefix="/tasks", tags=["Tasks"])


def _build_task_response(task: Task) -> TaskResponse:
    """Helper to construct a TaskResponse from an ORM object."""
    return TaskResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        project_id=task.project_id,
        project_name=task.project.name,
        assigned_to=task.assigned_to,
        assignee_name=task.assignee.name if task.assignee else None,
        created_by=task.created_by,
        creator_name=task.creator.name,
        status=task.status.value if isinstance(task.status, TaskStatus) else task.status,
        priority=task.priority.value if isinstance(task.priority, TaskPriority) else task.priority,
        due_date=task.due_date,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    request: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Create a new task within a project (admin only)."""
    # Validate project exists
    project = db.query(Project).filter(Project.id == request.project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Validate assignee exists and is a member of the project (if provided)
    if request.assigned_to:
        user = db.query(User).filter(User.id == request.assigned_to).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignee not found")

        # Check if assignee is a member of the project (or is an admin)
        if user.role != UserRole.admin:
            is_member = db.query(ProjectMember).filter(
                ProjectMember.project_id == request.project_id,
                ProjectMember.user_id == request.assigned_to,
            ).first()
            if not is_member:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Assignee is not a member of this project",
                )

    task = Task(
        title=request.title,
        description=request.description,
        project_id=request.project_id,
        assigned_to=request.assigned_to,
        created_by=current_user.id,
        priority=TaskPriority(request.priority),
        due_date=request.due_date,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return _build_task_response(task)


@router.get("/", response_model=list[TaskResponse])
def get_all_tasks(
    project_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    priority_filter: Optional[str] = Query(None, alias="priority"),
    assigned_to: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get tasks with optional filters.
    - Admin sees all tasks.
    - Member sees tasks from their projects only.
    """
    query = db.query(Task)

    # Role-based filtering
    if current_user.role == UserRole.member:
        member_project_ids = [
            pm.project_id for pm in
            db.query(ProjectMember).filter(ProjectMember.user_id == current_user.id).all()
        ]
        query = query.filter(Task.project_id.in_(member_project_ids))

    if project_id:
        query = query.filter(Task.project_id == project_id)

    if status_filter:
        try:
            task_status = TaskStatus(status_filter)
            query = query.filter(Task.status == task_status)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status: {status_filter}. Must be: todo, in_progress, done",
            )

    if priority_filter:
        try:
            task_priority = TaskPriority(priority_filter)
            query = query.filter(Task.priority == task_priority)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid priority: {priority_filter}. Must be: low, medium, high, urgent",
            )

    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)

    tasks = query.order_by(Task.created_at.desc()).all()
    return [_build_task_response(t) for t in tasks]


@router.get("/my-tasks", response_model=list[TaskResponse])
def get_my_tasks(
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get tasks assigned to the current user."""
    query = db.query(Task).filter(Task.assigned_to == current_user.id)

    if status_filter:
        try:
            task_status = TaskStatus(status_filter)
            query = query.filter(Task.status == task_status)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status: {status_filter}",
            )

    tasks = query.order_by(Task.created_at.desc()).all()
    return [_build_task_response(t) for t in tasks]


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single task by ID."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return _build_task_response(task)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    request: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update a task.
    - Admin can update any field.
    - Member can only update the status of tasks assigned to them.
    """
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    if current_user.role == UserRole.member:
        # Members can only update status of their own tasks
        if task.assigned_to != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update tasks assigned to you",
            )
        # Members can only change status
        if request.status:
            task.status = TaskStatus(request.status)
        # Ignore other fields for members
    else:
        # Admin can update everything
        if request.title is not None:
            task.title = request.title
        if request.description is not None:
            task.description = request.description
        if request.assigned_to is not None:
            task.assigned_to = request.assigned_to
        if request.status is not None:
            task.status = TaskStatus(request.status)
        if request.priority is not None:
            task.priority = TaskPriority(request.priority)
        if request.due_date is not None:
            task.due_date = request.due_date

    db.commit()
    db.refresh(task)
    return _build_task_response(task)


@router.delete("/{task_id}", status_code=status.HTTP_200_OK)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Delete a task (admin only)."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    db.delete(task)
    db.commit()
    return {"detail": "Task deleted successfully"}
