# Draftroom Evaluation Lab & Benchmark Suite

This directory contains the benchmark datasets, reference facts, and methodology for evaluating text summarization accuracy in Draftroom AI Studio, satisfying **Requirement A (Week 1 PDF: AI Text Summarizer)**.

---

## 1. Test Dataset (`test_cases.json`)

The test suite contains five distinct, realistic scenarios covering various domains and factual densities:

1. **TC-01: College Python Workshop** — High numerical density (dates, attendance numbers, tool names, completion percentages).
2. **TC-02: Community Cleanliness Programme** — Civic action scenario (times, locations, metrics in metric tons/km, organizational partnerships).
3. **TC-03: Renewable Energy Awareness Event** — Environmental conference (percentages, battery capacities, attendance, initiatives).
4. **TC-04: Online Education Programme** — Edtech cohort metrics (curriculum structure, global reach, retention rates, employment outcomes).
5. **TC-05: Small Business Product Launch** — Commercial consumer goods (locations, release dates, flavor variants, revenue pledges).

---

## 2. Evaluation Criteria & Human Scoring Rubric

To ensure rigorous evaluation without fabricated metrics, Draftroom implements a two-tier evaluation model:

### Tier 1: Deterministic Reference Fact Coverage (Automated Heuristic)
- The system extracts key entities and factual tokens from the reference facts.
- It calculates an automated coverage score representing the presence of core factual anchors (dates, names, metrics) in the generated summary.
- *Notice:* This heuristic provides an initial signal, but does **not** replace semantic validation.

### Tier 2: Human Evaluator Classification
Reviewers evaluate each summary against the source passage and reference facts using three standard grades:

| Grade | Criteria |
|---|---|
| **Accurate** | All statements in the summary are directly substantiated by the source passage. Numbers, dates, names, and entities are correct. No extraneous or hallucinated facts are present. |
| **Partially Accurate** | The core message is captured, but minor factual omissions, slight distortions, or minor imprecise wordings exist (e.g., misstating exact percentages or conflating roles). |
| **Inaccurate** | The summary contains hallucinated facts, contradicts source numbers or dates, misattributes critical outcomes, or severely distorts the source passage. |

### Missing Information & Unsupported Claims Logging
Evaluators log specific notes identifying:
- **Omitted facts**: Critical facts present in reference points but missing from the summary.
- **Unsupported claims**: Claims present in the summary that cannot be verified against the source passage.

---

## 3. Storage and Export
- Decisions can be recorded interactively inside the web application (`/evaluation`).
- Evaluator marks and notes are persisted in browser local storage.
- Results can be exported directly as structured JSON (`draftroom_eval_results.json`) or formatted Markdown reports (`draftroom_eval_report.md`).
- The same test cases are directly evaluated in `notebooks/week1_ai_text_summarizer.ipynb`.
