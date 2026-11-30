"""Shared test setup.

Tests run against a real PostgreSQL database (TEST_DATABASE_URL), never SQLite,
because constraints and locking behave differently. The schema is rebuilt from
the migrations once per run, and each test's changes are rolled back.
"""

import os

# Settings are read when vfsb is imported, so point them at the test database first.
os.environ["DATABASE_URL"] = os.environ["TEST_DATABASE_URL"]
os.environ["ENVIRONMENT"] = "test"

from collections.abc import AsyncIterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from httpx import ASGITransport, AsyncClient
from sqlalchemy import Connection, text
from sqlalchemy.ext.asyncio import AsyncSession

from vfsb.db import engine, get_session
from vfsb.main import app

BACKEND_DIR = Path(__file__).resolve().parent.parent


def _upgrade_to_head(connection: Connection) -> None:
    config = Config(
        file_=BACKEND_DIR / "alembic.ini",
        toml_file=BACKEND_DIR / "pyproject.toml",
    )
    config.attributes["connection"] = connection
    command.upgrade(config, "head")


@pytest.fixture(scope="session", autouse=True)
async def database() -> AsyncIterator[None]:
    """Rebuild the test database from the migrations, once per test run."""
    async with engine.begin() as connection:
        await connection.execute(text("DROP SCHEMA public CASCADE"))
        await connection.execute(text("CREATE SCHEMA public"))
        await connection.run_sync(_upgrade_to_head)
    yield
    await engine.dispose()


@pytest.fixture
async def db_session() -> AsyncIterator[AsyncSession]:
    """A session whose changes are rolled back when the test ends, even after commit()."""
    async with engine.connect() as connection:
        transaction = await connection.begin()
        session = AsyncSession(
            bind=connection,
            join_transaction_mode="create_savepoint",
            expire_on_commit=False,
        )
        try:
            yield session
        finally:
            await session.close()
            await transaction.rollback()


@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncIterator[AsyncClient]:
    """HTTP client for the API, sharing the test's rolled-back session."""

    async def test_session() -> AsyncIterator[AsyncSession]:
        yield db_session

    app.dependency_overrides[get_session] = test_session
    try:
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as http:
            yield http
    finally:
        app.dependency_overrides.clear()
