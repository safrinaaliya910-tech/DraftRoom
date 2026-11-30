from ..schemas.models import SocialMediaGenerateRequest


def build_social_prompt(request: SocialMediaGenerateRequest) -> str:
    """Constructs a platform-tailored prompt for social media copy generation."""

    platform_guidelines = {
        "LinkedIn": (
            "Platform: LinkedIn.\n"
            "Format: Professional editorial style. Start with a compelling single-line hook. "
            "Use clean paragraph spacing (1-2 sentences per block) for mobile readability. "
            "Deliver an insightful takeaway, career/industry reflection, or strategic learning. "
            "End with an engaging question that sparks authentic professional commentary."
        ),
        "Instagram": (
            "Platform: Instagram.\n"
            "Format: Visual, storytelling caption. Hook the audience in the first sentence before the fold. "
            "Use expressive, relatable language with tasteful emoji punctuation where natural. "
            "Include a clear Call To Action (e.g., 'Save this for later', 'Drop your thoughts in the comments')."
        ),
        "X": (
            "Platform: X (Twitter).\n"
            "Format: Crisp, punchy, high-signal post. Strictly respect brevity (under 280 characters if short, "
            "or a cohesive 2-3 tweet thread if medium/long). Maximum impact per word. No fluff."
        ),
        "Facebook": (
            "Platform: Facebook.\n"
            "Format: Community-friendly, conversational narrative. Warm, personable voice that invites dialogue "
            "and shares practical everyday value."
        ),
    }

    platform_guide = platform_guidelines.get(request.platform, platform_guidelines["LinkedIn"])

    hashtag_rule = (
        "HASHTAGS: Include 3-5 relevant, high-traffic, and context-specific hashtags at the very bottom."
        if request.include_hashtags
        else "HASHTAGS: STRICTLY DO NOT INCLUDE ANY HASHTAGS (#). Zero hashtags permitted."
    )

    length_rules = {
        "Short": "Keep the post brief, punchy, and instantly scannable.",
        "Medium": "Standard post length providing balanced context and a complete thought.",
        "Long": "Comprehensive deep-dive narrative / thread with rich detail.",
    }
    length_rule = length_rules.get(request.length, "Standard post length.")

    audience_clause = (
        f"- Target Audience: {request.target_audience}"
        if request.target_audience and request.target_audience.strip()
        else "- Target Audience: Platform followers and broader industry community"
    )

    return f"""You are Draftroom's Social Media Copywriter and Growth Strategist. Create an engaging, high-performing post tailored to the platform.

POST SPECIFICATIONS:
- Topic: {request.topic}
{audience_clause}
- Core Message / Main Takeaway: {request.main_message}
- Tone: {request.tone}
- Desired Length: {request.length} ({length_rule})

PLATFORM FORMATTING RULES:
{platform_guide}

{hashtag_rule}

Do not include preambles (e.g. 'Here is your post:'). Return only the formatted social post ready to publish.
"""
