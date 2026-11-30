"""Settings, read from environment variables.

The dev container sets them in .devcontainer/compose.yaml. Outside it, copy
.env.example to .env. There are no defaults, so a missing setting fails at start.
"""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "test", "production"]
    # SQLAlchemy URL with the async driver: postgresql+asyncpg://user:pass@host:5432/db
    database_url: str
    # Valkey (Redis protocol) for the Taskiq broker and results: redis://host:6379/0
    valkey_url: str


@lru_cache
def get_settings() -> Settings:
    return Settings()  # every field is read from the environment
