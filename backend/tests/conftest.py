import pytest
from typing import Optional
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.config import settings
from backend.app.services.gemini_service import (
    GeminiService,
    get_gemini_service,
    set_gemini_service,
    GeminiConfigurationError,
    GeminiAPIError,
)
from backend.app.services.summarizer_service import SummarizerService


class MockGeminiClient:
    """Simulates Google GenAI response object."""
    def __init__(self, text: str = "This is a high quality test response."):
        self.text = text


class MockGeminiService(GeminiService):
    """Deterministic mock for GeminiService in automated unit/integration tests."""
    
    def __init__(
        self,
        canned_response: str = "St. Xavier's Institute held a 3-day Python workshop on October 12-14, 2024 for 145 students, achieving 92% completion.",
        simulate_unconfigured: bool = False,
        simulate_quota_error: bool = False,
        simulate_invalid_key_error: bool = False,
    ):
        super().__init__(api_key="TEST_API_KEY_MOCK_12345", model="gemini-2.5-flash")
        self.canned_response = canned_response
        self.simulate_unconfigured = simulate_unconfigured
        self.simulate_quota_error = simulate_quota_error
        self.simulate_invalid_key_error = simulate_invalid_key_error
        self.calls = []

    @property
    def is_configured(self) -> bool:
        if self.simulate_unconfigured:
            return False
        return True

    def generate_text(
        self,
        prompt: str,
        temperature: float = 0.7,
        max_output_tokens: int = 2048,
        model_override: Optional[str] = None,
    ) -> str:
        self.calls.append({
            "prompt": prompt,
            "temperature": temperature,
            "max_output_tokens": max_output_tokens,
            "model_override": model_override,
        })

        if self.simulate_unconfigured:
            raise GeminiConfigurationError("Gemini API key is not configured.")

        if self.simulate_quota_error:
            raise GeminiAPIError("Resource exhausted: Rate limit exceeded (429).", status_code=429)

        if self.simulate_invalid_key_error:
            raise GeminiAPIError("API key invalid or unauthorized (401).", status_code=401)

        return self.canned_response


@pytest.fixture
def mock_gemini():
    """Provides a fresh MockGeminiService and restores standard service after test."""
    original_service = get_gemini_service()
    mock_svc = MockGeminiService()
    set_gemini_service(mock_svc)
    yield mock_svc
    set_gemini_service(original_service)


@pytest.fixture
def test_client(mock_gemini):
    """Provides a FastAPI test client with MockGeminiService wired in."""
    with TestClient(app) as client:
        yield client
