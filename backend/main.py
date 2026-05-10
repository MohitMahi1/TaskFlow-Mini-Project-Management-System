from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routes.auth_routes import router as auth_router
from routes.project_routes import router as project_router
from routes.task_routes import router as task_router
from routes.dashboard_routes import router as dashboard_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle — create tables."""
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown: nothing to clean up


app = FastAPI(
    title="TaskFlow API",
    description="Team Task Manager — Project & Task Management API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow React Vite dev server and production URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for easier deployment. You can restrict this later.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(project_router)
app.include_router(task_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {"message": "TaskFlow API running"}

# Trigger reload
