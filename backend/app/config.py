import os
from pathlib import Path


def _load_env_file() -> None:
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


_load_env_file()


class Settings:
    app_name: str = os.getenv("APP_NAME", "DONATE API")
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-only-secret")
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://postgres:Donate1234@localhost:5432/donate_db",
    )


settings = Settings()
