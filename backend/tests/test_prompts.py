import pytest
from backend.app.schemas.models import (
    SummaryLength,
    OutputFormat,
    BlogGenerateRequest,
    EmailGenerateRequest,
    CodeExplainRequest,
    SocialMediaGenerateRequest,
)
from backend.app.prompts.summarizer_prompts import build_summarizer_prompt
from backend.app.prompts.blog_prompts import build_blog_prompt
from backend.app.prompts.email_prompts import build_email_prompt
from backend.app.prompts.code_prompts import build_code_prompt
from backend.app.prompts.social_prompts import build_social_prompt


def test_summarizer_prompt_lengths():
    """Verify that different requested summary lengths correctly alter the prompt."""
    sample_text = "Renewable energy adoption grew significantly across the Midwest in 2024."
    
    prompt_short = build_summarizer_prompt(sample_text, SummaryLength.SHORT, OutputFormat.PARAGRAPH)
    assert "approximately 50 words" in prompt_short
    assert sample_text in prompt_short

    prompt_medium = build_summarizer_prompt(sample_text, SummaryLength.MEDIUM, OutputFormat.PARAGRAPH)
    assert "approximately 100 words" in prompt_medium

    prompt_detailed = build_summarizer_prompt(sample_text, SummaryLength.DETAILED, OutputFormat.PARAGRAPH)
    assert "approximately 200 words" in prompt_detailed


def test_summarizer_prompt_formats():
    """Verify that output formatting options alter prompt structure."""
    sample_text = "Clean energy investments reached new highs."

    prompt_para = build_summarizer_prompt(sample_text, SummaryLength.MEDIUM, OutputFormat.PARAGRAPH)
    assert "cohesive, well-flowing narrative paragraph" in prompt_para

    prompt_bullets = build_summarizer_prompt(sample_text, SummaryLength.MEDIUM, OutputFormat.BULLET_POINTS)
    assert "clean list of structured bullet points" in prompt_bullets

    prompt_takeaways = build_summarizer_prompt(sample_text, SummaryLength.MEDIUM, OutputFormat.KEY_TAKEAWAYS)
    assert "Key Takeaways" in prompt_takeaways


def test_blog_prompt_construction():
    """Verify that blog generation parameters are included in prompt."""
    req = BlogGenerateRequest(
        topic="Modern Python for Production",
        target_audience="Backend Developers",
        keywords="FastAPI, Pydantic, AsyncIO",
        tone="Professional",
        length="Medium",
        additional_instructions="Focus on type annotations.",
        output_style="markdown",
    )
    prompt = build_blog_prompt(req)
    assert "Modern Python for Production" in prompt
    assert "Backend Developers" in prompt
    assert "FastAPI, Pydantic, AsyncIO" in prompt
    assert "Professional" in prompt
    assert "Focus on type annotations." in prompt
    assert "Markdown" in prompt


def test_email_prompt_construction():
    """Verify that email drafting parameters are included in prompt."""
    req = EmailGenerateRequest(
        purpose="Project status update",
        recipient="Internship Mentor",
        main_points="Completed Week 1 tasks, implemented summarization service.",
        tone="Respectful",
        length="Short",
    )
    prompt = build_email_prompt(req)
    assert "Project status update" in prompt
    assert "Internship Mentor" in prompt
    assert "Completed Week 1 tasks" in prompt
    assert "Respectful" in prompt
    assert "Subject:" in prompt


def test_code_prompt_construction():
    """Verify that code explanation parameters and non-execution rules are present."""
    code = "def fib(n):\n    return n if n <= 1 else fib(n-1) + fib(n-2)"
    req = CodeExplainRequest(
        code=code,
        language="Python",
        level="Intermediate",
        style="Step-by-step explanation",
    )
    prompt = build_code_prompt(req)
    assert code in prompt
    assert "Python" in prompt
    assert "Step-by-step explanation" in prompt
    assert "Do not execute" in prompt


def test_social_prompt_hashtags_toggle():
    """Verify that include_hashtags toggle strictly modifies prompt instructions."""
    req_with_tags = SocialMediaGenerateRequest(
        topic="Draftroom Launch",
        platform="LinkedIn",
        main_message="Launching Draftroom AI Studio today.",
        tone="Professional",
        include_hashtags=True,
    )
    prompt_with = build_social_prompt(req_with_tags)
    assert "Include 3-5 relevant" in prompt_with

    req_no_tags = SocialMediaGenerateRequest(
        topic="Draftroom Launch",
        platform="X",
        main_message="Launching Draftroom AI Studio today.",
        tone="Bold",
        include_hashtags=False,
    )
    prompt_without = build_social_prompt(req_no_tags)
    assert "STRICTLY DO NOT INCLUDE ANY HASHTAGS" in prompt_without
