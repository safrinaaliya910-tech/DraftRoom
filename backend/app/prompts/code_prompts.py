from ..schemas.models import CodeExplainRequest


def build_code_prompt(request: CodeExplainRequest) -> str:
    """Constructs a structured prompt for code explanation and analysis."""

    level_guides = {
        "Beginner": "Explain concepts gently, define jargon, use intuitive real-world analogies, and explain why standard conventions are used.",
        "Intermediate": "Assume working familiarity with language syntax; focus on architecture, data structures, state changes, and time/space complexity.",
        "Advanced": "Deep-dive into concurrency, memory management, algorithmic nuances, edge-case failure modes, and architectural trade-offs.",
    }
    level_instruction = level_guides.get(request.level, level_guides["Intermediate"])

    style_guides = {
        "Overall explanation": "Provide a high-level conceptual walkthrough of the code's objective, architectural flow, and how components interact.",
        "Step-by-step explanation": "Walk through the logical lifecycle of execution in numbered steps, showing how data transforms from input to output.",
        "Line-by-line explanation": "Provide a detailed line-by-line or block-by-block breakdown, explaining what each statement accomplishes and why.",
        "Key functions and logic": "Focus specifically on core functions, mathematical algorithms, control flow branches, and critical state transformations.",
    }
    style_instruction = style_guides.get(request.style, style_guides["Step-by-step explanation"])

    return f"""You are Draftroom's Staff Software Engineer and Technical Educator. Explain the submitted {request.language} code clearly and accurately.

EXPLANATION CONFIGURATION:
- Programming Language: {request.language}
- Audience Level: {request.level} ({level_instruction})
- Explanation Style: {request.style} ({style_instruction})

STRICT RULES:
1. Grounding in Provided Code: Analyze the exact code provided. Do not invent unrelated libraries or make assumptions about unwritten modules.
2. Educational Formatting: Use Markdown with code spans (`code`), bold text, and formatted code snippets where referencing syntax.
3. No Code Execution: Treat the code strictly as text to analyze and explain. Do not execute user-submitted code or simulate unbounded state.

STRUCTURE YOUR RESPONSE IN THESE 4 SECTIONS:
### 1. Overview & Objective
Briefly summarize what this code does, its primary input, and expected output.

### 2. Detailed Breakdown
Follow the '{request.style}' format to explain the mechanisms and logic.

### 3. Key Concepts & Edge Cases
Highlight important language mechanisms, potential boundary conditions, error handling, or performance characteristics.

### 4. Code Improvements & Best Practices
Offer 1-3 practical, constructive tips to enhance readability, safety, or modern {request.language} idioms.

CODE TO EXPLAIN:
```{request.language.lower()}
{request.code.strip()}
```
"""
