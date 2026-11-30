"""Checks that the test database setup itself works: real PostgreSQL, isolated tests."""

import pytest
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession


async def test_check_constraints_are_enforced(db_session: AsyncSession) -> None:
    # Scores are integers from 0 to 300 (docs/quality.md); the database is the last guard.
    await db_session.execute(
        text("CREATE TABLE game (score integer NOT NULL CHECK (score BETWEEN 0 AND 300))")
    )
    await db_session.execute(text("INSERT INTO game (score) VALUES (300)"))

    with pytest.raises(IntegrityError):
        await db_session.execute(text("INSERT INTO game (score) VALUES (301)"))


async def test_changes_from_other_tests_are_rolled_back(db_session: AsyncSession) -> None:
    result = await db_session.execute(text("SELECT to_regclass('game')"))

    assert result.scalar_one() is None
