from typing import Optional
from ..schemas.models import BlogGenerateRequest


def build_blog_prompt(request: BlogGenerateRequest) -> str:
    """Constructs a structured prompt for blog article generation."""
    
    length_guides = {
        "Short": "approximately 350-450 words (crisp, focused article)",
        "Medium": "approximately 700-900 words (thorough, balanced article)",
        "Long": "approximately 1200-1500 words (deep-dive, authoritative article)",
    }
    length_desc = length_guides.get(request.length, "approximately 700 words")

    format_instruction = (
        "Format the article in clean Markdown with clear '# Title', '## Headings', and '### Subheadings' where appropriate."
        if request.output_style == "markdown"
        else "Format the article in clean plain text with capitalized headings and paragraph breaks. Do not use Markdown formatting symbols."
    )

    keywords_clause = (
        f"- Target Keywords to weave in naturally: {request.keywords}"
        if request.keywords and request.keywords.strip()
        else "- Keywords: Select naturally fitting industry terms."
    )

    extra_clause = (
        f"- Additional User Instructions: {request.additional_instructions}"
        if request.additional_instructions and request.additional_instructions.strip()
        else ""
    )

    return f"""You are Draftroom's Senior Editorial Staff Writer. Write a high-quality, engaging, and well-researched blog post based on the parameters below.

ARTICLE SPECIFICATIONS:
- Topic: {request.topic}
- Target Audience: {request.target_audience or 'General readers interested in the subject'}
- Writing Tone: {request.tone}
- Desired Length: {length_desc}
{keywords_clause}
{extra_clause}
- {format_instruction}

STRUCTURAL REQUIREMENTS:
1. Compelling Headline: Create an engaging, non-clickbait title that immediately communicates value.
2. Hook & Introduction: Start with a strong hook, establish why this topic matters right now, and outline the thesis.
3. Well-Organized Body Sections: Use substantive headings that break down key concepts with vivid examples, actionable advice, or analytical depth.
4. Engaging Transitions: Ensure natural editorial flow between paragraphs. Avoid repetitive sentence structures.
5. Thoughtful Conclusion: Synthesize key takeaways and end with a forward-looking reflection or call to thought.

Do not output conversational conversational preambles (e.g., 'Sure, here is your blog post'). Start directly with the title.
"""
