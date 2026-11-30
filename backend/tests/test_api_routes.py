import pytest
from fastapi.testclient import TestClient
from backend.app.core.config import settings
from backend.tests.conftest import MockGeminiService
from backend.app.services.gemini_service import set_gemini_service


def test_health_endpoint(test_client: TestClient):
    resp = test_client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert "active_model" in data
    assert "version" in data


def test_config_status_endpoint(test_client: TestClient):
    resp = test_client.get("/api/config/status")
    assert resp.status_code == 200
    data = resp.json()
    assert "is_configured" in data
    assert "model" in data
    assert "max_input_characters" in data
    assert "masked_key" in data
    # Ensure raw secret is never exposed
    assert data["masked_key"] != "TEST_API_KEY_MOCK_12345"


def test_summarize_endpoint_success(test_client: TestClient, mock_gemini: MockGeminiService):
    payload = {
        "text": "St. Xavier's Institute of Engineering held a 3-day intensive Python workshop in October 2024.",
        "length": "short",
        "format": "paragraph",
        "temperature": 0.5,
    }
    resp = test_client.post("/api/summarize", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert "summary" in data
    assert data["length_requested"] == "short"
    assert data["format_requested"] == "paragraph"
    assert data["temperature_used"] == 0.5


def test_summarize_empty_input_rejected(test_client: TestClient):
    resp = test_client.post("/api/summarize", json={"text": "   ", "length": "short"})
    assert resp.status_code in (400, 422)
    data = resp.json()
    error_text = str(data).lower()
    assert "cannot be empty" in error_text or "string_too_short" in error_text or "value_error" in error_text



def test_summarize_oversized_input_rejected(test_client: TestClient):
    limit = settings.MAX_INPUT_CHARACTERS
    payload = {
        "text": "X" * (limit + 100),
        "length": "medium",
    }
    resp = test_client.post("/api/summarize", json=payload)
    assert resp.status_code == 400
    assert "exceeds the maximum character limit" in resp.json()["detail"]


def test_summarize_invalid_temperature_rejected(test_client: TestClient):
    payload = {
        "text": "Valid text input.",
        "temperature": 1.8,  # > 1.0 violates ge=0.0, le=1.0
    }
    resp = test_client.post("/api/summarize", json=payload)
    assert resp.status_code == 422


def test_generate_blog_endpoint(test_client: TestClient):
    payload = {
        "topic": "Future of AI Development",
        "target_audience": "Tech Enthusiasts",
        "keywords": "AI, Generative Models",
        "tone": "Informative",
        "length": "Medium",
        "output_style": "markdown",
        "temperature": 0.7,
    }
    resp = test_client.post("/api/generate/blog", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["mode"] == "blog"
    assert "result" in data
    assert data["word_count"] > 0


def test_generate_email_endpoint(test_client: TestClient):
    payload = {
        "purpose": "Requesting project feedback",
        "recipient": "Team Lead",
        "main_points": "Finished the Draftroom UI and Gemini integration.",
        "tone": "Professional",
        "length": "Short",
        "temperature": 0.6,
    }
    resp = test_client.post("/api/generate/email", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["mode"] == "email"
    assert "result" in data


def test_explain_code_endpoint(test_client: TestClient):
    payload = {
        "code": "def add(a, b): return a + b",
        "language": "Python",
        "level": "Beginner",
        "style": "Overall explanation",
        "temperature": 0.3,
    }
    resp = test_client.post("/api/generate/code", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["mode"] == "code"
    assert "result" in data


def test_generate_social_endpoint(test_client: TestClient):
    payload = {
        "topic": "Product Launch",
        "platform": "LinkedIn",
        "main_message": "Draftroom AI Studio is now live.",
        "tone": "Professional",
        "include_hashtags": True,
        "length": "Short",
        "temperature": 0.7,
    }
    resp = test_client.post("/api/generate/social", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["mode"] == "social"
    assert "result" in data


def test_unified_generate_invalid_mode(test_client: TestClient):
    resp = test_client.post("/api/generate", json={"mode": "unknown_mode"})
    assert resp.status_code == 422


def test_evaluate_cases_endpoint(test_client: TestClient):
    resp = test_client.get("/api/evaluate/cases")
    assert resp.status_code == 200
    cases = resp.json()
    assert len(cases) == 5
    case_ids = [c["id"] for c in cases]
    assert "TC-01" in case_ids
    assert "TC-05" in case_ids


def test_evaluate_run_endpoint(test_client: TestClient):
    payload = {
        "case_ids": ["TC-01"],
        "length": "short",
        "format": "paragraph",
        "temperature": 0.2,
    }
    resp = test_client.post("/api/evaluate/run", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_evaluated"] == 1
    assert len(data["results"]) == 1
    res = data["results"][0]
    assert res["id"] == "TC-01"
    assert "summary" in res
    assert "fact_coverage_score" in res


def test_unconfigured_api_key_returns_503(test_client: TestClient):
    # Set mock to simulate unconfigured key
    unconf_mock = MockGeminiService(simulate_unconfigured=True)
    set_gemini_service(unconf_mock)

    resp = test_client.post(
        "/api/summarize",
        json={"text": "Valid source text.", "length": "short"},
    )
    assert resp.status_code == 503
    assert "not configured" in resp.json()["detail"].lower()


def test_gemini_quota_error_returns_429(test_client: TestClient):
    quota_mock = MockGeminiService(simulate_quota_error=True)
    set_gemini_service(quota_mock)

    resp = test_client.post(
        "/api/summarize",
        json={"text": "Valid source text.", "length": "short"},
    )
    assert resp.status_code == 429
    assert "rate limit" in resp.json()["detail"].lower()
