import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError

from .api import router
from .db import Base, SessionLocal, engine
from .seed import seed

log = logging.getLogger("jan")


def init_db(retries: int = 30) -> None:
    """Create tables and seed demo data, waiting for PostgreSQL to come up."""
    for attempt in range(retries):
        try:
            Base.metadata.create_all(engine)
            with SessionLocal() as db:
                if seed(db):
                    log.warning("Seeded demo data")
            return
        except OperationalError:
            log.warning("Database not ready (%s/%s), retrying...", attempt + 1, retries)
            time.sleep(2)
    raise RuntimeError("Could not connect to the database")


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Jan(잔) API", version="0.1.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(router)
