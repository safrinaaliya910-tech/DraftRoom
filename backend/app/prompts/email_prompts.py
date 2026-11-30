from ..schemas.models import EmailGenerateRequest


def build_email_prompt(request: EmailGenerateRequest) -> str:
    """Constructs a structured prompt for professional email drafting."""
    
    length_guides = {
        "Short": "concise and direct (approx. 75-120 words), respecting busy schedules",
        "Medium": "balanced and professional (approx. 150-250 words), providing adequate context",
        "Detailed": "thorough and nuanced (approx. 300-450 words), covering background, reasoning, and next steps",
    }
    length_desc = length_guides.get(request.length, "balanced and professional")

    extra_clause = (
        f"- Specific Constraints / Context: {request.additional_instructions}"
        if request.additional_instructions and request.additional_instructions.strip()
        else ""
    )

    return f"""You are Draftroom's Executive Communication Specialist. Draft a refined, high-impact email based on the following requirements.

EMAIL SPECIFICATIONS:
- Purpose: {request.purpose}
- Recipient / Role: {request.recipient}
- Core Points to Address:
{request.main_points}
- Tone: {request.tone}
- Length Preference: {length_desc}
{extra_clause}

COMMUNICATION PRINCIPLES:
1. Natural & Human Voice: Sound genuine and articulate. Avoid corporate buzzword overload and robotic phrasing.
2. Clear Subject Line: Provide a clear, relevant, and engaging subject line formatted as 'Subject: <Your Subject Line>'.
3. Proper Salutation: Use an appropriate greeting tailored to '{request.recipient}'.
4. Cohesive Body: Structure the content logically with clear paragraph breaks so the recipient can scan and digest easily.
5. Action-Oriented: Clearly articulate any next steps, questions, or deadlines without being demanding.
6. Professional Sign-off: Include a respectful closing sign-off suitable for the tone (e.g., 'Best regards,', 'Sincerely,'). Do not invent specific personal names; use '[Your Name]' or a suitable placeholder if required.

Output format must start with:
Subject: <Subject Line>

<Greeting>
<Body paragraphs>
<Sign-off>
"""
