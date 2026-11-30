"""FastAPI application. Every route is under /api, the path Caddy sends here."""

import asyncio
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import APIRouter, FastAPI, Response, status
from fastapi.routing import APIRoute
from pydantic import BaseModel
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from vfsb.config import get_settings
from vfsb.db import SessionDep, engine
from vfsb.tasks import broker

CHECK_TIMEOUT_SECONDS = 2

type DependencyState = Literal["ok", "unavailable"]


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None]:
    # The worker starts the broker itself; the API needs it to send tasks.
    if not broker.is_worker_process:
        await broker.startup()
    yield
    if not broker.is_worker_process:
        await broker.shutdown()
    await engine.dispose()


def operation_id(route: APIRoute) -> str:
    """Use the function name as the OpenAPI operation id, for a readable TS client."""
    return route.name


app = FastAPI(
    title="VFSB API",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
    generate_unique_id_function=operation_id,
)
router = APIRouter(prefix="/api")


class Health(BaseModel):
    status: Literal["ok", "degraded"]
    database: DependencyState
    broker: DependencyState


async def check_database(session: SessionDep) -> DependencyState:
    try:
        async with asyncio.timeout(CHECK_TIMEOUT_SECONDS):
            await session.execute(text("SELECT 1"))
    except SQLAlchemyError, OSError:
        return "unavailable"
    return "ok"


async def check_broker() -> DependencyState:
    try:
        async with (
            asyncio.timeout(CHECK_TIMEOUT_SECONDS),
            Redis.from_url(get_settings().valkey_url) as valkey,
        ):
            await valkey.ping()
    except RedisError, OSError:
        return "unavailable"
    return "ok"


@router.get(
    "/health",
    responses={503: {"model": Health, "description": "The database or the broker is unavailable"}},
)
async def health(session: SessionDep, response: Response) -> Health:
    """Whether the API can reach the database and the task broker."""
    database, task_broker = await asyncio.gather(check_database(session), check_broker())
    healthy = database == "ok" and task_broker == "ok"
    if not healthy:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return Health(
        status="ok" if healthy else "degraded",
        database=database,
        broker=task_broker,
    )


app.include_router(router)
