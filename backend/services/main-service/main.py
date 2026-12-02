import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import router
from config.logging import setup_logging

setup_logging()

# Off by default so /docs and /openapi.json are never exposed by accident.
# Dev compose turns them on; prod leaves the website to own /docs.
docs_enabled = os.getenv("DOCS_ENABLED", "").lower() in {"1", "true", "yes"}

app = FastAPI(
    title="Main Service",
    version="0.1.0",
    root_path="/api",
    docs_url="/docs" if docs_enabled else None,
    redoc_url="/redoc" if docs_enabled else None,
    openapi_url="/openapi.json" if docs_enabled else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/health")
async def health() -> dict:
    return {"status": "healthy", "service": "main-service"}
