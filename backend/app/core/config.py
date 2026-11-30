import os
from pathlib import Path
from typing import List, Optional, Any, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv

# Locate project root directory (d:\Skill Project1)
_CURRENT_DIR = Path(__file__).resolve().parent
_BACKEND_DIR = _CURRENT_DIR.parent.parent
_PROJECT_ROOT = _BACKEND_DIR.parent

# Load .env if it exists in project root or backend dir
_env_candidates = [
    _PROJECT_ROOT / ".env",
    _BACKEND_DIR / ".env",
    Path(".env").resolve(),
]

for env_path in _env_candidates:
    if env_path.is_file():
        load_dotenv(dotenv_path=env_path, override=False)
        break


class Settings(BaseSettings):
    """Draftroom Application Configuration."""
    
    # Project Identity
    PROJECT_NAME: str = "Draftroom – AI Writing & Text Studio"
    PROJECT_TAGLINE: str = "A clearer space for better writing."
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Gemini Configuration
    GEMINI_API_KEY: str = Field(default="", alias="GEMINI_API_KEY")
    GEMINI_MODEL: str = Field(default="gemini-2.5-flash", alias="GEMINI_MODEL")
    MAX_INPUT_CHARACTERS: int = Field(default=20000, alias="MAX_INPUT_CHARACTERS")
    
    # Server & CORS
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            v_clean = v.strip()
            if v_clean.startswith("[") and v_clean.endswith("]"):
                import json
                try:
                    return json.loads(v_clean)
                except Exception:
                    pass
            return [x.strip() for x in v_clean.split(",") if x.strip()]
        elif isinstance(v, list):
            return v
        return ["http://localhost:5173", "http://127.0.0.1:5173"]

    
    model_config = SettingsConfigDict(
        env_file=str(_PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def is_api_configured(self) -> bool:
        """Check if a genuine, non-placeholder Gemini API key is configured."""
        val = self.GEMINI_API_KEY.strip() if self.GEMINI_API_KEY else ""
        if not val or val.upper() in {"YOUR_API_KEY_HERE", "NONE", "PLACEHOLDER", "TEST"}:
            return False
        return len(val) >= 10

    @property
    def masked_api_key(self) -> str:
        """Return safe masked representation of the API key for status display."""
        if not self.is_api_configured:
            return ""
        val = self.GEMINI_API_KEY.strip()
        if len(val) <= 8:
            return "********"
        return f"{val[:4]}...{val[-4:]}"


# Singleton instance
settings = Settings()


def get_settings() -> Settings:
    """Dependency helper for FastAPI."""
    return settings
