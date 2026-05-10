from datetime import datetime, date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User, Project, ProjectMember, Task, TaskStatus, UserRole
from schemas import DashboardStats, UserResponse, MemberStats
from dependencies import get_current_user, get_current_admin

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns aggregated stats for the dashboard.
    Admins see global stats; members see their own assigned stats.
    """
    today = datetime.utcnow()

    if current_user.role == UserRole.admin:
        total_projects = db.query(Project).count()
        total_tasks = db.query(Task).count()
        tasks_todo = db.query(Task).filter(Task.status == TaskStatus.todo).count()
        tasks_in_progress = db.query(Task).filter(Task.status == TaskStatus.in_progress).count()
        tasks_done = db.query(Task).filter(Task.status == TaskStatus.done).count()
        overdue_tasks = db.query(Task).filter(
            Task.due_date < today,
            Task.status != TaskStatus.done,
        ).count()
        total_members = db.query(User).filter(User.role == UserRole.member).count()
    else:
        # Member specific metrics
        member_project_ids = [
            pm.project_id for pm in
            db.query(ProjectMember).filter(ProjectMember.user_id == current_user.id).all()
        ]
        total_projects = len(member_project_ids)

        my_tasks = db.query(Task).filter(Task.assigned_to == current_user.id)
        total_tasks = my_tasks.count()
        tasks_todo = my_tasks.filter(Task.status == TaskStatus.todo).count()
        tasks_in_progress = my_tasks.filter(Task.status == TaskStatus.in_progress).count()
        tasks_done = my_tasks.filter(Task.status == TaskStatus.done).count()
        overdue_tasks = db.query(Task).filter(
            Task.assigned_to == current_user.id,
            Task.due_date < today,
            Task.status != TaskStatus.done,
        ).count()
        total_members = 0  # Not relevant for members

    return DashboardStats(
        total_projects=total_projects,
        total_tasks=total_tasks,
        tasks_todo=tasks_todo,
        tasks_in_progress=tasks_in_progress,
        tasks_done=tasks_done,
        overdue_tasks=overdue_tasks,
        total_members=total_members,
    )


@router.get("/members", response_model=list[UserResponse])
def get_all_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Returns a list of all members (admin access required)."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        UserResponse(
            id=u.id,
            name=u.name,
            email=u.email,
            role=u.role.value if hasattr(u.role, "value") else u.role,
            created_at=u.created_at,
        )
        for u in users
    ]


@router.get("/member-stats", response_model=list[MemberStats])
def get_member_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """Returns task statistics aggregated per member."""
    today = datetime.utcnow()
    members = db.query(User).filter(User.role == UserRole.member).all()

    result = []
    for member in members:
        my_tasks = db.query(Task).filter(Task.assigned_to == member.id)
        total = my_tasks.count()
        done = my_tasks.filter(Task.status == TaskStatus.done).count()
        in_progress = my_tasks.filter(Task.status == TaskStatus.in_progress).count()
        overdue = db.query(Task).filter(
            Task.assigned_to == member.id,
            Task.due_date < today,
            Task.status != TaskStatus.done,
        ).count()

        result.append(
            MemberStats(
                user=UserResponse(
                    id=member.id,
                    name=member.name,
                    email=member.email,
                    role=member.role.value if hasattr(member.role, "value") else member.role,
                    created_at=member.created_at,
                ),
                total_tasks=total,
                tasks_done=done,
                tasks_in_progress=in_progress,
                tasks_overdue=overdue,
            )
        )

    return result
