from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import User
from app.routers import admin, auth
from app.security import hash_password


def initialize_database() -> None:
    Base.metadata.create_all(bind=engine)
    # create_all does not add columns to existing Neon/PostgreSQL tables.
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE"))
        connection.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'"))
        connection.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_note TEXT"))
    if not settings.admin_email or not settings.admin_password:
        return

    email = settings.admin_email.strip().lower()
    with SessionLocal() as db:
        user = db.scalar(select(User).where(func.lower(User.email) == email))
        if user is not None:
            if user.role != "admin":
                user.full_name = settings.admin_name
                user.role = "admin"
                user.password_hash = hash_password(settings.admin_password.get_secret_value())
                db.commit()
            return
        db.add(
            User(
                full_name=settings.admin_name,
                email=email,
                password_hash=hash_password(settings.admin_password.get_secret_value()),
                role="admin",
            )
        )
        db.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Norte Banco API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"^https://t3-react-[a-z0-9-]+-thomascanozapata571-5950\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(auth.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
