from ..schemas.models import SummaryLength, OutputFormat


def build_summarizer_prompt(
    text: str,
    length: SummaryLength,
    output_format: OutputFormat,
) -> str:
    """
    Constructs an editorial, fact-preserving prompt for text summarization.
    Enforces strict grounding, zero extraneous facts, target word count, and formatting structure.
    """
    length_instructions = {
        SummaryLength.SHORT: (
            "Target length: approximately 50 words (brief, high-density overview)."
        ),
        SummaryLength.MEDIUM: (
            "Target length: approximately 100 words (balanced, comprehensive summary)."
        ),
        SummaryLength.DETAILED: (
            "Target length: approximately 200 words (in-depth coverage of context, facts, and conclusions)."
        ),
    }[length]

    format_instructions = {
        OutputFormat.PARAGRAPH: (
            "Format: Produce the summary as a cohesive, well-flowing narrative paragraph (or two short paragraphs if detailed). Do not use bullet points or numbering."
        ),
        OutputFormat.BULLET_POINTS: (
            "Format: Present the summary as a clean list of structured bullet points (- item). Each point should capture a distinct factual facet without fluff."
        ),
        OutputFormat.KEY_TAKEAWAYS: (
            "Format: Present the summary with a brief introductory statement followed by numbered 'Key Takeaways' (e.g. 1. [Takeaway]: explanation) capturing the core insights."
        ),
    }[output_format]

    return f"""You are Draftroom's Senior Editorial Summarizer. Your goal is to produce an accurate, objective, and clear summary of the provided text.

CRITICAL FACTUAL INTEGRITY RULES:
1. Strict Grounding: Every statement in your summary must be directly substantiated by the source text below.
2. Zero Hallucination: Do NOT introduce external facts, assumptions, or personal opinions.
3. Preserve Precision: Never alter numbers, dates, times, names, locations, metrics, or causal relationships.
4. Factuality Over Length: Strive to achieve the requested target length, but if the source text is too brief to satisfy the word count without inventing unsupported claims, prioritize factual truthfulness over word length.
5. No Conversational Fluff: Do NOT include meta-commentary such as "Here is the summary:", "In conclusion,", or conversational greetings. Return only the summary text.

SPECIFICATIONS:
- {length_instructions}
- {format_instructions}

SOURCE TEXT TO SUMMARIZE:
\"\"\"
{text.strip()}
\"\"\"

SUMMARY:"""
