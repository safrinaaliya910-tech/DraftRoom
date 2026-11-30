import pytest
from backend.app.schemas.models import SummaryLength, OutputFormat
from backend.app.services.summarizer_service import SummarizerService
from backend.app.services.gemini_service import GeminiConfigurationError, GeminiAPIError
from backend.tests.conftest import MockGeminiService
from backend.app.core.config import settings


def test_summarize_empty_input_raises_value_error():
    mock_gemini = MockGeminiService()
    svc = SummarizerService(gemini_service=mock_gemini)

    with pytest.raises(ValueError, match="cannot be empty"):
        svc.summarize("")

    with pytest.raises(ValueError, match="cannot be empty"):
        svc.summarize("   \n\t  ")


def test_summarize_oversized_input_raises_value_error():
    mock_gemini = MockGeminiService()
    svc = SummarizerService(gemini_service=mock_gemini)

    limit = settings.MAX_INPUT_CHARACTERS
    huge_text = "A" * (limit + 50)

    with pytest.raises(ValueError, match="exceeds the maximum character limit"):
        svc.summarize(huge_text)


def test_summarize_valid_request():
    canned = "Green Hills RWA organized a drive clearing 1.4 metric tons of debris on Sept 15, 2024."
    mock_gemini = MockGeminiService(canned_response=canned)
    svc = SummarizerService(gemini_service=mock_gemini)

    source_text = "On Sunday, September 15, 2024, the Green Hills Resident Welfare Association cleared debris..."
    response = svc.summarize(
        text=source_text,
        length=SummaryLength.SHORT,
        output_format=OutputFormat.PARAGRAPH,
        temperature=0.4,
    )

    assert response.success is True
    assert response.summary == canned
    assert response.word_count == len(canned.split())
    assert response.length_requested == "short"
    assert response.format_requested == "paragraph"
    assert response.temperature_used == 0.4
    assert len(mock_gemini.calls) == 1
    assert mock_gemini.calls[0]["temperature"] == 0.4


def test_summarize_missing_api_key_raises_error():
    mock_gemini = MockGeminiService(simulate_unconfigured=True)
    svc = SummarizerService(gemini_service=mock_gemini)

    with pytest.raises(GeminiConfigurationError):
        svc.summarize("Valid test content to summarize.")


def test_summarize_api_quota_error_handling():
    mock_gemini = MockGeminiService(simulate_quota_error=True)
    svc = SummarizerService(gemini_service=mock_gemini)

    with pytest.raises(GeminiAPIError) as exc_info:
        svc.summarize("Valid test content to summarize.")
    assert exc_info.value.status_code == 429
