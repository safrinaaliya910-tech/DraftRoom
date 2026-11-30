import logging
from typing import Optional
from ..core.config import settings
from ..schemas.models import SummaryLength, OutputFormat, SummarizeRequest, SummarizeResponse
from ..prompts.summarizer_prompts import build_summarizer_prompt
from .gemini_service import GeminiService, get_gemini_service

logger = logging.getLogger("draftroom.summarizer")


class SummarizerService:
    """
    Core AI Text Summarization Service.
    Shared across the FastAPI Web API, Evaluation Suite, and Jupyter Notebook.
    """

    def __init__(self, gemini_service: Optional[GeminiService] = None):
        self.gemini_service = gemini_service or get_gemini_service()

    def summarize(
        self,
        text: str,
        length: SummaryLength = SummaryLength.MEDIUM,
        output_format: OutputFormat = OutputFormat.PARAGRAPH,
        temperature: float = 0.7,
        model_override: Optional[str] = None,
    ) -> SummarizeResponse:
        """
        Validates text input and executes summarization using the Gemini API.

        Raises:
            ValueError: If input is empty, whitespace-only, or exceeds MAX_INPUT_CHARACTERS.
            GeminiConfigurationError: If API key is missing.
            GeminiAPIError: If the remote API call fails.
        """
        # 1. Validate empty input
        if not text or not text.strip():
            raise ValueError("Input text cannot be empty or contain only whitespace.")

        clean_text = text.strip()

        # 2. Validate excessively long input
        max_chars = settings.MAX_INPUT_CHARACTERS
        if len(clean_text) > max_chars:
            raise ValueError(
                f"Input text exceeds the maximum character limit of {max_chars:,} characters "
                f"({len(clean_text):,} characters provided). Please shorten your document."
            )

        # 3. Build fact-preserving prompt
        prompt = build_summarizer_prompt(
            text=clean_text,
            length=length,
            output_format=output_format,
        )

        # 4. Invoke Gemini API
        summary_raw = self.gemini_service.generate_text(
            prompt=prompt,
            temperature=temperature,
            model_override=model_override,
        )

        # 5. Clean up output (remove markdown fences or redundant labels if model added any)
        clean_summary = summary_raw.strip()
        if clean_summary.startswith("```") and clean_summary.endswith("```"):
            lines = clean_summary.split("\n")
            if len(lines) >= 3:
                clean_summary = "\n".join(lines[1:-1]).strip()

        word_count = len(clean_summary.split())
        char_count = len(clean_summary)

        return SummarizeResponse(
            summary=clean_summary,
            word_count=word_count,
            character_count=char_count,
            model_used=model_override or self.gemini_service.model,
            length_requested=length.value,
            format_requested=output_format.value,
            temperature_used=temperature,
            success=True,
            message="Summary generated successfully.",
        )


def get_summarizer_service() -> SummarizerService:
    return SummarizerService(gemini_service=get_gemini_service())

