import logging
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends, status

from ..core.config import settings, get_settings, Settings
from ..schemas.models import (
    ConfigStatusResponse,
    HealthResponse,
    SummarizeRequest,
    SummarizeResponse,
    GenerationMode,
    BlogGenerateRequest,
    EmailGenerateRequest,
    CodeExplainRequest,
    SocialMediaGenerateRequest,
    GenericGenerateRequest,
    GenerateResponse,
    EvaluationCase,
    EvaluationRunRequest,
    EvaluationRunResponse,
)
from ..services.gemini_service import (
    GeminiService,
    get_gemini_service,
    GeminiConfigurationError,
    GeminiAPIError,
)
from ..services.summarizer_service import (
    SummarizerService,
    get_summarizer_service,
)
from ..services.evaluation_service import (
    EvaluationService,
    get_evaluation_service,
)
from ..prompts.blog_prompts import build_blog_prompt
from ..prompts.email_prompts import build_email_prompt
from ..prompts.code_prompts import build_code_prompt
from ..prompts.social_prompts import build_social_prompt

logger = logging.getLogger("draftroom.api")
router = APIRouter()


# ---------------------------------------------------------------------------
# Health & Configuration Status
# ---------------------------------------------------------------------------

@router.get("/health", response_model=HealthResponse)
def get_health(cfg: Settings = Depends(get_settings)):
    """Health check endpoint confirming service status and Gemini configuration."""
    return HealthResponse(
        status="healthy",
        version=cfg.VERSION,
        gemini_configured=cfg.is_api_configured,
        active_model=cfg.GEMINI_MODEL,
    )


@router.get("/config/status", response_model=ConfigStatusResponse)
def get_config_status(cfg: Settings = Depends(get_settings)):
    """
    Returns non-sensitive configuration status for the UI connection indicator.
    Strictly masks the API key and never exposes secrets.
    """
    return ConfigStatusResponse(
        is_configured=cfg.is_api_configured,
        model=cfg.GEMINI_MODEL,
        max_input_characters=cfg.MAX_INPUT_CHARACTERS,
        masked_key=cfg.masked_api_key,
        version=cfg.VERSION,
        project_name=cfg.PROJECT_NAME,
        tagline=cfg.PROJECT_TAGLINE,
    )


# ---------------------------------------------------------------------------
# Feature One: AI Text Summarizer
# ---------------------------------------------------------------------------

@router.post("/summarize", response_model=SummarizeResponse)
def summarize_text(
    request: SummarizeRequest,
    summarizer: SummarizerService = Depends(get_summarizer_service),
):
    """
    Core text summarization endpoint.
    Validates input length, enforces grounding prompt, and calls Gemini API.
    """
    try:
        response = summarizer.summarize(
            text=request.text,
            length=request.length,
            output_format=request.format,
            temperature=request.temperature,
        )
        return response

    except ValueError as val_err:
        logger.warning(f"Summarization validation rejected: {val_err}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err),
        )
    except GeminiConfigurationError as cfg_err:
        logger.error(f"Summarization configuration error: {cfg_err}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(cfg_err),
        )
    except GeminiAPIError as api_err:
        logger.error(f"Summarization Gemini API error: {api_err.message}")
        raise HTTPException(
            status_code=api_err.status_code,
            detail=api_err.message,
        )
    except Exception as e:
        logger.error(f"Unhandled error during summarization: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during summarization. Please check server logs.",
        )


# ---------------------------------------------------------------------------
# Feature Two: Blog Writer
# ---------------------------------------------------------------------------

@router.post("/generate/blog", response_model=GenerateResponse)
def generate_blog(
    request: BlogGenerateRequest,
    gemini: GeminiService = Depends(get_gemini_service),
):
    """Generates structured blog articles with titles, headings, and conclusion."""
    try:
        prompt = build_blog_prompt(request)
        result_text = gemini.generate_text(
            prompt=prompt,
            temperature=request.temperature,
            max_output_tokens=3072,
        )
        return GenerateResponse(
            mode="blog",
            result=result_text,
            word_count=len(result_text.split()),
            character_count=len(result_text),
            model_used=gemini.model,
            temperature_used=request.temperature,
            metadata={
                "topic": request.topic,
                "tone": request.tone,
                "length": request.length,
                "output_style": request.output_style,
            },
        )
    except GeminiConfigurationError as cfg_err:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(cfg_err))
    except GeminiAPIError as api_err:
        raise HTTPException(status_code=api_err.status_code, detail=api_err.message)


# ---------------------------------------------------------------------------
# Feature Three: Email Drafter
# ---------------------------------------------------------------------------

@router.post("/generate/email", response_model=GenerateResponse)
def generate_email(
    request: EmailGenerateRequest,
    gemini: GeminiService = Depends(get_gemini_service),
):
    """Generates tailored professional emails with subject, body, and closing."""
    try:
        prompt = build_email_prompt(request)
        result_text = gemini.generate_text(
            prompt=prompt,
            temperature=request.temperature,
            max_output_tokens=1500,
        )
        return GenerateResponse(
            mode="email",
            result=result_text,
            word_count=len(result_text.split()),
            character_count=len(result_text),
            model_used=gemini.model,
            temperature_used=request.temperature,
            metadata={
                "purpose": request.purpose,
                "recipient": request.recipient,
                "tone": request.tone,
                "length": request.length,
            },
        )
    except GeminiConfigurationError as cfg_err:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(cfg_err))
    except GeminiAPIError as api_err:
        raise HTTPException(status_code=api_err.status_code, detail=api_err.message)


# ---------------------------------------------------------------------------
# Feature Four: Code Explainer
# ---------------------------------------------------------------------------

@router.post("/generate/code", response_model=GenerateResponse)
def explain_code(
    request: CodeExplainRequest,
    gemini: GeminiService = Depends(get_gemini_service),
):
    """Explains submitted source code without executing it."""
    try:
        prompt = build_code_prompt(request)
        result_text = gemini.generate_text(
            prompt=prompt,
            temperature=request.temperature,
            max_output_tokens=2500,
        )
        return GenerateResponse(
            mode="code",
            result=result_text,
            word_count=len(result_text.split()),
            character_count=len(result_text),
            model_used=gemini.model,
            temperature_used=request.temperature,
            metadata={
                "language": request.language,
                "level": request.level,
                "style": request.style,
            },
        )
    except GeminiConfigurationError as cfg_err:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(cfg_err))
    except GeminiAPIError as api_err:
        raise HTTPException(status_code=api_err.status_code, detail=api_err.message)


# ---------------------------------------------------------------------------
# Feature Five: Social Media Writer
# ---------------------------------------------------------------------------

@router.post("/generate/social", response_model=GenerateResponse)
def generate_social_post(
    request: SocialMediaGenerateRequest,
    gemini: GeminiService = Depends(get_gemini_service),
):
    """Generates platform-optimized social media posts."""
    try:
        prompt = build_social_prompt(request)
        result_text = gemini.generate_text(
            prompt=prompt,
            temperature=request.temperature,
            max_output_tokens=1024,
        )
        return GenerateResponse(
            mode="social",
            result=result_text,
            word_count=len(result_text.split()),
            character_count=len(result_text),
            model_used=gemini.model,
            temperature_used=request.temperature,
            metadata={
                "platform": request.platform,
                "tone": request.tone,
                "include_hashtags": request.include_hashtags,
                "length": request.length,
            },
        )
    except GeminiConfigurationError as cfg_err:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(cfg_err))
    except GeminiAPIError as api_err:
        raise HTTPException(status_code=api_err.status_code, detail=api_err.message)


# ---------------------------------------------------------------------------
# Unified Studio Generation Endpoint
# ---------------------------------------------------------------------------

@router.post("/generate", response_model=GenerateResponse)
def generate_studio_content(
    payload: GenericGenerateRequest,
    gemini: GeminiService = Depends(get_gemini_service),
):
    """
    Unified router for Writing Studio generation modes: blog, email, code, social.
    Dispatches to appropriate prompt builder and applies temperature controls.
    """
    try:
        if payload.mode == GenerationMode.BLOG:
            if not payload.blog:
                raise HTTPException(status_code=400, detail="Missing blog configuration in payload.")
            req = payload.blog.model_copy(update={"temperature": payload.temperature})
            return generate_blog(req, gemini)

        elif payload.mode == GenerationMode.EMAIL:
            if not payload.email:
                raise HTTPException(status_code=400, detail="Missing email configuration in payload.")
            req = payload.email.model_copy(update={"temperature": payload.temperature})
            return generate_email(req, gemini)

        elif payload.mode == GenerationMode.CODE:
            if not payload.code:
                raise HTTPException(status_code=400, detail="Missing code configuration in payload.")
            req = payload.code.model_copy(update={"temperature": payload.temperature})
            return explain_code(req, gemini)

        elif payload.mode == GenerationMode.SOCIAL:
            if not payload.social:
                raise HTTPException(status_code=400, detail="Missing social configuration in payload.")
            req = payload.social.model_copy(update={"temperature": payload.temperature})
            return generate_social_post(req, gemini)

        else:
            raise HTTPException(status_code=400, detail=f"Unsupported generation mode: {payload.mode}")

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in unified generate: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Feature Six: Evaluation Lab
# ---------------------------------------------------------------------------

@router.get("/evaluate/cases", response_model=List[EvaluationCase])
def get_evaluation_cases(
    eval_service: EvaluationService = Depends(get_evaluation_service),
):
    """Returns the five pre-configured benchmark evaluation cases."""
    try:
        return eval_service.load_built_in_cases()
    except Exception as e:
        logger.error(f"Failed to load evaluation cases: {e}")
        raise HTTPException(status_code=500, detail="Unable to load evaluation benchmark cases.")


@router.post("/evaluate/run", response_model=EvaluationRunResponse)
def run_evaluations(
    request: EvaluationRunRequest,
    eval_service: EvaluationService = Depends(get_evaluation_service),
):
    """
    Runs actual Gemini summarization across test cases and computes automated fact coverage metrics.
    """
    try:
        return eval_service.run_evaluations(request)
    except GeminiConfigurationError as cfg_err:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(cfg_err))
    except GeminiAPIError as api_err:
        raise HTTPException(status_code=api_err.status_code, detail=api_err.message)
    except Exception as e:
        logger.error(f"Evaluation run failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
