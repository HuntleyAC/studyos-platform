import os
from functools import lru_cache
from pathlib import Path

from pydantic import AnyHttpUrl, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import dotenv_values


BACKEND_DIR = Path(__file__).resolve().parents[2]
DEFAULT_ENV_FILE = BACKEND_DIR / ".env"


def load_env_file() -> None:
    env_file = Path(os.getenv("STUDYOS_ENV_FILE", DEFAULT_ENV_FILE)).resolve()
    if not env_file.exists():
        return

    for key, value in dotenv_values(env_file).items():
        if value is not None:
            os.environ.setdefault(key, value)


load_env_file()


class Settings(BaseSettings):
    app_name: str = "StudyOS API"
    environment: str = "local"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    database_url: str

    jwt_secret_key: str = Field(min_length=32)
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    backend_cors_origins: list[AnyHttpUrl] | str = []

    model_config = SettingsConfigDict(
        env_file=str(DEFAULT_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("backend_cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: list[str] | str) -> list[str] | str:
        if isinstance(value, str) and value:
            return [origin.strip() for origin in value.split(",")]
        return value

    @property
    def cors_origins(self) -> list[str]:
        return [str(origin).rstrip("/") for origin in self.backend_cors_origins]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
