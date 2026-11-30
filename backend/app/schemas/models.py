from enum import Enum
from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field, field_validator


class SummaryLength(str, Enum):
    SHORT = "short"        # ~50 words
    MEDIUM = "medium"      # ~100 words
    DETAILED = "detailed"  # ~200 words

    @property
    def target_word_count(self) -> int:
        return {
            SummaryLength.SHORT: 50,
            SummaryLength.MEDIUM: 100,
            SummaryLength.DETAILED: 200,
        }[self]

    @property
    def description(self) -> str:
        return {
            SummaryLength.SHORT: "Short (approx. 50 words)",
            SummaryLength.MEDIUM: "Medium (approx. 100 words)",
            SummaryLength.DETAILED: "Detailed (approx. 200 words)",
        }[self]


class OutputFormat(str, Enum):
    PARAGRAPH = "paragraph"
    BULLET_POINTS = "bullet_points"
    KEY_TAKEAWAYS = "key_takeaways"

    @property
    def label(self) -> str:
        return {
            OutputFormat.PARAGRAPH: "Paragraph",
            OutputFormat.BULLET_POINTS: "Bullet Points",
            OutputFormat.KEY_TAKEAWAYS: "Key Takeaways",
        }[self]


class SummarizeRequest(BaseModel):
    """Payload for text summarization."""
    text: str = Field(..., description="Source text to summarize")
    length: SummaryLength = Field(default=SummaryLength.MEDIUM, description="Target summary length")
    format: OutputFormat = Field(default=OutputFormat.PARAGRAPH, description="Output formatting structure")
    temperature: float = Field(default=0.7, ge=0.0, le=1.0, description="Creativity / randomness parameter (0.0 to 1.0)")

    @field_validator("text")
    @classmethod
    def validate_not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Input text cannot be empty or contain only whitespace.")
        return v


class SummarizeResponse(BaseModel):
    """Structured response for summarization."""
    summary: str
    word_count: int
    character_count: int
    model_used: str
    length_requested: str
    format_requested: str
    temperature_used: float
    success: bool = True
    message: Optional[str] = None


class GenerationMode(str, Enum):
    BLOG = "blog"
    EMAIL = "email"
    CODE = "code"
    SOCIAL = "social"


# Feature Two: Blog Writer
class BlogGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=2, description="Blog topic or headline focus")
    target_audience: Optional[str] = Field(default="General readers", description="Target readership")
    keywords: Optional[str] = Field(default="", description="Comma-separated focus keywords")
    tone: Literal["Professional", "Informative", "Conversational", "Educational", "Friendly"] = "Informative"
    length: Literal["Short", "Medium", "Long"] = "Medium"
    additional_instructions: Optional[str] = Field(default="", description="Specific guidance or constraints")
    output_style: Literal["markdown", "plain_text"] = "markdown"
    temperature: float = Field(default=0.7, ge=0.0, le=1.0)

    @field_validator("topic")
    @classmethod
    def validate_topic(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Blog topic cannot be empty.")
        return v.strip()


# Feature Three: Email Drafter
class EmailGenerateRequest(BaseModel):
    purpose: str = Field(..., min_length=2, description="Objective or purpose of the email")
    recipient: str = Field(..., min_length=1, description="Recipient name or role")
    main_points: str = Field(..., min_length=2, description="Key points or action items to include")
    tone: Literal["Formal", "Professional", "Friendly", "Respectful"] = "Professional"
    length: Literal["Short", "Medium", "Detailed"] = "Medium"
    additional_instructions: Optional[str] = Field(default="", description="Specific constraints or context")
    temperature: float = Field(default=0.7, ge=0.0, le=1.0)


# Feature Four: Code Explainer
class CodeExplainRequest(BaseModel):
    code: str = Field(..., min_length=2, description="Source code snippet to explain")
    language: Literal["Python", "JavaScript", "TypeScript", "Java", "C", "C++", "HTML", "CSS", "Other"] = "Python"
    level: Literal["Beginner", "Intermediate", "Advanced"] = "Intermediate"
    style: Literal["Overall explanation", "Step-by-step explanation", "Line-by-line explanation", "Key functions and logic"] = "Step-by-step explanation"
    temperature: float = Field(default=0.4, ge=0.0, le=1.0)

    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Code snippet cannot be empty.")
        return v


# Feature Five: Social Media Writer
class SocialMediaGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=2, description="Post topic or subject")
    platform: Literal["LinkedIn", "Instagram", "X", "Facebook"] = "LinkedIn"
    target_audience: Optional[str] = Field(default="", description="Target platform audience")
    main_message: str = Field(..., min_length=2, description="Key takeaway or central message")
    tone: Literal["Professional", "Engaging", "Casual", "Inspiring", "Bold"] = "Professional"
    include_hashtags: bool = Field(default=True, description="Whether to append relevant hashtags")
    length: Literal["Short", "Medium", "Long"] = "Medium"
    temperature: float = Field(default=0.7, ge=0.0, le=1.0)


# Generic / Studio Generation Request
class GenericGenerateRequest(BaseModel):
    mode: GenerationMode
    temperature: float = Field(default=0.7, ge=0.0, le=1.0)
    blog: Optional[BlogGenerateRequest] = None
    email: Optional[EmailGenerateRequest] = None
    code: Optional[CodeExplainRequest] = None
    social: Optional[SocialMediaGenerateRequest] = None


class GenerateResponse(BaseModel):
    mode: str
    result: str
    word_count: int
    character_count: int
    model_used: str
    temperature_used: float
    metadata: Dict[str, Any] = Field(default_factory=dict)
    success: bool = True
    message: Optional[str] = None


# Evaluation Schemas
class EvaluationCase(BaseModel):
    id: str
    topic: str
    title: str
    passage: str
    reference_facts: List[str]
    expected_key_points: List[str]


class EvaluationRunRequest(BaseModel):
    case_ids: Optional[List[str]] = None
    custom_cases: Optional[List[EvaluationCase]] = None
    length: SummaryLength = SummaryLength.MEDIUM
    format: OutputFormat = OutputFormat.PARAGRAPH
    temperature: float = Field(default=0.3, ge=0.0, le=1.0)


class EvaluationCaseResult(BaseModel):
    id: str
    topic: str
    title: str
    passage: str
    reference_facts: List[str]
    expected_key_points: List[str]
    summary: str
    word_count: int
    model_used: str
    fact_coverage_score: float  # Automated heuristic (0.0 to 100.0)
    matched_facts: List[str]
    missing_facts_hints: List[str]


class EvaluationRunResponse(BaseModel):
    results: List[EvaluationCaseResult]
    total_evaluated: int
    model_used: str
    temperature_used: float
    timestamp: str


class ConfigStatusResponse(BaseModel):
    is_configured: bool
    model: str
    max_input_characters: int
    masked_key: str
    version: str
    project_name: str
    tagline: str


class HealthResponse(BaseModel):
    status: str
    version: str
    gemini_configured: bool
    active_model: str
