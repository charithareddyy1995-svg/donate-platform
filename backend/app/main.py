from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.models.listing import Listing  # noqa: F401
from app.models.user import User  # noqa: F401
from app.routers.auth import router as auth_router
from app.routers.listings import router as listings_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(listings_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
