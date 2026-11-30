import json
import re
from pathlib import Path
from typing import List, Optional, Dict, Any, Tuple
from datetime import datetime, timezone

from ..schemas.models import (
    EvaluationCase,
    EvaluationCaseResult,
    EvaluationRunRequest,
    EvaluationRunResponse,
    SummaryLength,
    OutputFormat,
)
from .summarizer_service import SummarizerService, get_summarizer_service
from ..core.config import settings

# Find test_cases.json path
_CURRENT_DIR = Path(__file__).resolve().parent
_TEST_CASES_PATH = _CURRENT_DIR.parent.parent.parent / "evaluation" / "test_cases.json"

STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "were", "been", "have",
    "over", "into", "their", "will", "would", "about", "which", "after", "before",
    "during", "under", "these", "those", "also", "each", "other", "such", "than",
}


def extract_factual_tokens(text: str) -> set[str]:
    """Extracts distinctive factual tokens (numbers, acronyms, capitalized words, key nouns)."""
    tokens = set()
    # Match numbers, percentages, dates
    num_matches = re.findall(r"\b\d+(?:[\.,]\d+)?%?\b", text)
    tokens.update([m.lower() for m in num_matches])
    
    # Match words of length >= 4 that are not common stop words
    words = re.findall(r"\b[A-Za-z]{4,}\b", text)
    for w in words:
        wl = w.lower()
        if wl not in STOPWORDS:
            tokens.add(wl)
    return tokens


def compute_fact_coverage(reference_fact: str, summary_text: str) -> Tuple[bool, float]:
    """
    Checks if a reference fact's core anchors are represented in the summary.
    Returns (is_matched, ratio).
    """
    fact_tokens = extract_factual_tokens(reference_fact)
    if not fact_tokens:
        return True, 100.0

    summary_lower = summary_text.lower()
    matched_count = sum(1 for token in fact_tokens if token in summary_lower)
    ratio = matched_count / len(fact_tokens)
    
    # Match threshold: at least 45% of key tokens present
    is_matched = ratio >= 0.45
    return is_matched, round(ratio * 100, 1)


class EvaluationService:
    """Evaluation runner for benchmark test cases."""

    def __init__(self, summarizer_service: Optional[SummarizerService] = None):
        self.summarizer_service = summarizer_service or get_summarizer_service()

    @staticmethod
    def load_built_in_cases() -> List[EvaluationCase]:
        if not _TEST_CASES_PATH.is_file():
            raise FileNotFoundError(f"Evaluation benchmark file not found at {_TEST_CASES_PATH}")
        with open(_TEST_CASES_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        return [EvaluationCase(**item) for item in data]

    def run_evaluations(self, request: EvaluationRunRequest) -> EvaluationRunResponse:
        """
        Executes summarization on the specified evaluation cases and computes factual coverage.
        """
        all_cases = request.custom_cases or self.load_built_in_cases()
        
        # Filter if specific case IDs requested
        if request.case_ids:
            target_ids = set(request.case_ids)
            selected_cases = [c for c in all_cases if c.id in target_ids]
        else:
            selected_cases = all_cases

        results: List[EvaluationCaseResult] = []

        for case in selected_cases:
            # Generate summary via core summarizer service
            res = self.summarizer_service.summarize(
                text=case.passage,
                length=request.length,
                output_format=request.format,
                temperature=request.temperature,
            )

            # Analyze factual coverage against reference facts
            matched_facts: List[str] = []
            missing_facts_hints: List[str] = []
            coverage_ratios: List[float] = []

            for fact in case.reference_facts:
                is_matched, ratio = compute_fact_coverage(fact, res.summary)
                coverage_ratios.append(ratio)
                if is_matched:
                    matched_facts.append(fact)
                else:
                    missing_facts_hints.append(fact)

            avg_score = (
                round(sum(coverage_ratios) / len(coverage_ratios), 1)
                if coverage_ratios
                else 100.0
            )

            results.append(
                EvaluationCaseResult(
                    id=case.id,
                    topic=case.topic,
                    title=case.title,
                    passage=case.passage,
                    reference_facts=case.reference_facts,
                    expected_key_points=case.expected_key_points,
                    summary=res.summary,
                    word_count=res.word_count,
                    model_used=res.model_used,
                    fact_coverage_score=avg_score,
                    matched_facts=matched_facts,
                    missing_facts_hints=missing_facts_hints,
                )
            )

        return EvaluationRunResponse(
            results=results,
            total_evaluated=len(results),
            model_used=self.summarizer_service.gemini_service.model,
            temperature_used=request.temperature,
            timestamp=datetime.now(timezone.utc).isoformat(),
        )



_evaluation_service_instance: Optional[EvaluationService] = None


def get_evaluation_service() -> EvaluationService:
    global _evaluation_service_instance
    if _evaluation_service_instance is None:
        _evaluation_service_instance = EvaluationService()
    return _evaluation_service_instance
