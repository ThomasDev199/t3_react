from datetime import UTC, datetime, timedelta

from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app.dependencies import AdminUser, DbSession
from app.models import AdminAuditLog, User
from app.schemas import AdminAuditResponse, AdminOverview, AdminUserCreate, AdminUserResponse, AdminUserUpdate
from app.security import hash_password

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/overview", response_model=AdminOverview)
def overview(_admin: AdminUser, db: DbSession) -> AdminOverview:
    now = datetime.now(UTC)
    total_users = db.scalar(select(func.count()).select_from(User)) or 0
    total_admins = db.scalar(select(func.count()).select_from(User).where(User.role == "admin")) or 0
    total_clients = db.scalar(select(func.count()).select_from(User).where(User.role == "client")) or 0
    active_users = db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(True))) or 0
    suspended_users = db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(False))) or 0
    pending_verifications = db.scalar(
        select(func.count()).select_from(User).where(User.role == "client", User.verification_status == "pending")
    ) or 0
    new_users = db.scalar(
        select(func.count()).select_from(User).where(User.created_at >= now - timedelta(days=30), User.role == "client")
    ) or 0
    return AdminOverview(
        total_users=total_users,
        total_admins=total_admins,
        total_clients=total_clients,
        new_users_30_days=new_users,
        active_users=active_users,
        suspended_users=suspended_users,
        pending_verifications=pending_verifications,
    )


@router.get("/users", response_model=list[AdminUserResponse])
def list_users(_admin: AdminUser, db: DbSession) -> list[User]:
    return list(db.scalars(select(User).order_by(User.created_at.desc())).all())


@router.get("/audit", response_model=list[AdminAuditResponse])
def audit_log(_admin: AdminUser, db: DbSession) -> list[AdminAuditLog]:
    return list(db.scalars(select(AdminAuditLog).order_by(AdminAuditLog.created_at.desc()).limit(100)).all())


@router.post("/users", response_model=AdminUserResponse, status_code=status.HTTP_201_CREATED)
def create_user(payload: AdminUserCreate, admin: AdminUser, db: DbSession) -> User:
    email = str(payload.email).strip().lower()
    exists = db.scalar(select(User.id).where(func.lower(User.email) == email))
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ese correo ya está asociado a una cuenta.")
    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.flush()
    db.add(AdminAuditLog(actor_id=admin.id, target_id=user.id, action="user.created", summary=f"Creó una cuenta con rol {user.role}."))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ese correo ya está asociado a una cuenta.") from None
    db.refresh(user)
    return user


@router.patch("/users/{user_id}", response_model=AdminUserResponse)
def update_user(user_id: UUID, payload: AdminUserUpdate, admin: AdminUser, db: DbSession) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No se encontró la cuenta.")

    changes = {field: value for field, value in payload.model_dump(exclude_unset=True).items() if value is not None}
    if not changes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No se recibieron cambios.")

    if "email" in changes and changes["email"] is not None:
        email = str(changes["email"]).strip().lower()
        exists = db.scalar(select(User.id).where(func.lower(User.email) == email, User.id != user.id))
        if exists:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ese correo ya está asociado a otra cuenta.")
        changes["email"] = email

    next_role = changes.get("role", user.role)
    next_active = changes.get("is_active", user.is_active)
    if user.id == admin.id and (next_role != "admin" or not next_active):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No puedes quitarte tu propio acceso administrativo ni suspender tu cuenta.")

    if user.role == "admin" and user.is_active and (next_role != "admin" or not next_active):
        other_active_admins = db.scalar(
            select(func.count()).select_from(User).where(
                User.role == "admin", User.is_active.is_(True), User.id != user.id
            )
        ) or 0
        if other_active_admins == 0:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Debe quedar al menos un administrador activo.")

    edited_fields = ", ".join(changes.keys())
    for field, value in changes.items():
        setattr(user, field, value)
    db.add(AdminAuditLog(actor_id=admin.id, target_id=user.id, action="user.updated", summary=f"Actualizó los campos: {edited_fields}."))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="No fue posible guardar los cambios; revisa que el correo sea único.") from None
    db.refresh(user)
    return user

