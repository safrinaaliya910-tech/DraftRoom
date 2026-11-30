# Draftroom — AI Writing & Text Studio

> **A clearer space for better writing.**
>
> An AI-powered writing and text summarization workspace built with Python, FastAPI, React 19, TypeScript and the Google Gemini API.

![Project](https://img.shields.io/badge/Project-AI%20Writing%20Studio-4258D8)
![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB)
![React](https://img.shields.io/badge/React-19-61DAFB)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

---

## 1. Overview

**Draftroom – AI Writing & Text Studio** is a full-stack Generative AI application developed as part of the Skill Nexis Generative AI & LLM Development Internship.

The application brings together AI-powered text summarization, writing assistance and factual evaluation in one workspace.

It combines two main objectives from the Week 1 internship requirements:

- **AI Text Summarization:** Generate concise summaries from user-provided text, support multiple summary lengths, handle invalid inputs and evaluate factual accuracy using sample test cases.
- **AI Writing Assistant:** Generate blog articles, professional emails, code explanations and social media posts using task-specific prompt templates and configurable generation settings.

The application uses a Python backend to communicate securely with the Gemini API and a React frontend to provide an interactive writing experience.

## 2. Key Features

### AI Text Summarizer

- Summarizes user-provided text using the Gemini API.
- Three summary lengths:
  - Short – approximately 50 words.
  - Medium – approximately 100 words.
  - Detailed – approximately 200 words.
- Three output formats:
  - Paragraph.
  - Bullet points.
  - Key takeaways.
- Text input and supported text-file uploads.
- Character counter and input validation.
- Handles empty and excessively long input.
- Copy and download generated summaries.
- Prompts designed to preserve important facts and reduce unsupported information.

### AI Writing Studio

**Blog Writer**
- Generates structured blog articles.
- Supports topic, audience, keywords and writing tone.
- Offers different content lengths.
- Produces titles, introductions, headings and conclusions.

**Professional Email Drafter**
- Generates professional and natural email drafts.
- Supports different communication tones.
- Creates subject lines, greetings, email bodies and closings.
- Includes a separate copy-subject option.

**Code Explainer**
- Explains code in multiple programming languages.
- Supports beginner, intermediate and advanced explanations.
- Offers overall, step-by-step and line-by-line explanation styles.
- Does not execute user-submitted code.

**Social Media Writer**
- Generates content for LinkedIn, Instagram, X and Facebook.
- Supports platform-specific writing styles.
- Includes configurable tone and length.
- Provides an option to include or exclude hashtags.

### Generation Controls

- Temperature slider from 0.0 to 1.0.
- Configurable generation behaviour.
- Dynamic prompt templates.
- Markdown and plain-text output options.
- Copy, download, clear and regenerate controls.

### Evaluation Lab

- Five sample summarization benchmark cases.
- Original passage and generated summary comparison.
- Reference-fact coverage indicators.
- Human evaluation options:
  - Accurate.
  - Partially Accurate.
  - Inaccurate.
- Reviewer notes.
- Evaluation history saved in browser local storage.
- Export results in JSON and Markdown formats.

### Additional Features

- Responsive editorial workspace.
- Recent generation history.
- Settings and API connection status.
- Loading, validation and error states.
- Secure server-side API-key configuration.

---

## 3. Application Design

Draftroom follows an editorial-inspired interface rather than a conventional AI chatbot layout.

**Design direction:**
- Warm ivory background: `#F6F4EF`
- Deep charcoal: `#20221F`
- Cobalt blue accent: `#4258D8`
- Muted neutral typography.
- Clean workspace navigation.
- Document-focused input and output areas.
- Subtle animations and interactive controls.
- Responsive desktop and mobile layouts.

The interface is designed to keep attention on writing, reading and generated content.

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS, Custom CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Validation | Pydantic v2 |
| AI Integration | Google Gemini API |
| Python SDK | google-genai |
| Environment Management | python-dotenv |
| Notebook | Jupyter Notebook |
| Testing | Pytest, HTTPX |
| Local Storage | Browser localStorage |

---

## 5. Project Architecture

```text
Draftroom-AI-Studio/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes.py
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py
│   │   │
│   │   ├── prompts/
│   │   │   ├── summarizer_prompts.py
│   │   │   ├── blog_prompts.py
│   │   │   ├── email_prompts.py
│   │   │   ├── code_prompts.py
│   │   │   └── social_prompts.py
│   │   │
│   │   ├── schemas/
│   │   │   └── models.py
│   │   │
│   │   ├── services/
│   │   │   ├── gemini_service.py
│   │   │   ├── summarizer_service.py
│   │   │   └── evaluation_service.py
│   │   │
│   │   └── main.py
│   │
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── evaluation/
│   ├── test_cases.json
│   └── README.md
│
├── notebooks/
│   └── week1_ai_text_summarizer.ipynb
│
├── scripts/
│   └── build_notebook.py
│
├── .env.example
├── .gitignore
├── README.md
├── PROJECT_REQUIREMENTS.md
├── pytest.ini
└── start_windows.bat
```

---

## 6. Prerequisites

Install the following before running the project:

| Requirement | Version |
|---|---|
| Python | 3.11 or newer |
| Node.js | 18 or newer |
| npm | Included with Node.js |
| Google Gemini API Key | Required for live AI generation |
| Git | Recommended for version control |

Check the installed versions:

```powershell
py --version
node --version
npm --version
git --version
```

---

## 7. Gemini API Configuration

Draftroom uses Google's official Gemini API through the `google-genai` Python SDK.

### Step 1: Create an API key

Visit [Google AI Studio](https://aistudio.google.com/apikey).

Sign in with your Google account and create an API key.

### Step 2: Configure environment variables

Create a `.env` file in the project root by copying `.env.example`.

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure the following:

```env
GEMINI_API_KEY=YOUR_API_KEY_HERE
GEMINI_MODEL=YOUR_SUPPORTED_GEMINI_MODEL
MAX_INPUT_CHARACTERS=20000
```

Replace the API-key placeholder with your actual Gemini API key and select a model supported by your API project.

### Security

- The API key is stored only in the backend environment.
- The key is never intentionally exposed to frontend JavaScript.
- The `.env` file must not be committed to GitHub.
- The `.env.example` file contains placeholders only.

---

## 8. Installation and Setup

These instructions are for Windows PowerShell.

### Step 1: Open the project folder

```powershell
cd "path\to\Draftroom-AI-Studio"
```

### Step 2: Create a Python virtual environment

```powershell
py -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

### Step 3: Install backend dependencies

```powershell
python -m pip install -r backend\requirements.txt
```

### Step 4: Install frontend dependencies

```powershell
npm --prefix frontend install
```

### Step 5: Configure the Gemini API key

Create and configure the root `.env` file as explained in Section 7.

---

## 9. Running the Application

### Option A: Windows One-Click Launcher

Run the included launcher:

```powershell
.\start_windows.bat
```

The launcher starts the backend and frontend development services in separate terminal windows.

Open the application:

**Frontend:** http://localhost:5173

### Option B: Manual Startup

Open two PowerShell terminals in the project root.

**Terminal 1 – Backend**

```powershell
.\venv\Scripts\Activate.ps1

python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 – Frontend**

```powershell
npm --prefix frontend run dev
```

Open:

- Application: http://localhost:5173
- Backend health: http://127.0.0.1:8000/api/health
- API documentation: http://127.0.0.1:8000/docs

---

## 10. API Endpoints

The FastAPI backend provides endpoints for the application's main operations.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Backend health status |
| `/api/config/status` | GET | API configuration status |
| `/api/summarize` | POST | Generate text summaries |
| `/api/generate` | POST | Generate writing content |
| `/api/evaluate/run` | POST | Run summarization evaluations |

The available endpoints and request schemas can be inspected through the FastAPI Swagger interface at `/docs`.

---

## 11. Jupyter Notebook – Week 1 Deliverable

The dedicated Week 1 summarization notebook is available at:

```text
notebooks/week1_ai_text_summarizer.ipynb
```

It covers:

1. Project introduction and objectives.
2. Libraries and model explanation.
3. Gemini API configuration.
4. Text input and summary-length configuration.
5. Reusable summarization functionality.
6. Empty-input validation.
7. Excessive-input validation.
8. Five summarization examples.
9. Factual accuracy evaluation.
10. Results and conclusion.

### Run the notebook

Activate the project's virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Install notebook dependencies if required:

```powershell
python -m pip install notebook ipykernel
```

Register the kernel:

```powershell
python -m ipykernel install --user --name=draftroom-kernel --display-name="Python (Draftroom)"
```

Launch:

```powershell
python -m jupyter notebook notebooks/week1_ai_text_summarizer.ipynb
```

Select the Draftroom kernel and execute the notebook using **Run All**.

A valid Gemini API key is required for live model generation.

---

## 12. Evaluation Methodology

The Evaluation Lab contains five sample benchmark scenarios:

| Test ID | Scenario | Evaluation Focus |
|---|---|---|
| TC-01 | College Python Workshop | Dates, attendance and topics |
| TC-02 | Community Cleanliness Programme | Participants and collected waste |
| TC-03 | Renewable Energy Awareness Event | Attendance and solar assessments |
| TC-04 | Online Education Programme | Student participation and retention |
| TC-05 | Small Business Product Launch | Sales and business information |

These are sample benchmark scenarios used to evaluate summarization behaviour.

### Evaluation Criteria

**Factual Correctness**

Checks whether the summary preserves the facts from the original passage.

**Completeness**

Checks whether important information has been retained.

**Groundedness**

Checks whether the summary introduces information that is not supported by the input.

**Instruction Following**

Checks whether the generated response follows the requested format and length.

### Human Evaluation

Each generated summary can be reviewed using three verdicts:

- Accurate – all important statements are supported by the source.
- Partially Accurate – the main meaning is preserved but some information is missing or imprecise.
- Inaccurate – the response contains significant factual errors or unsupported claims.

Automated reference-fact matching is used as an additional indicator and is not treated as proof of factual accuracy.

Evaluation decisions and reviewer notes can be exported in JSON and Markdown formats.

---

## 13. Running Automated Tests

Activate the Python virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Run the backend test suite:

```powershell
python -m pytest backend\tests -v
```

The test suite covers:

- Empty and whitespace input validation.
- Oversized text handling.
- Summary-length validation.
- Output-format validation.
- Prompt construction for different writing modes.
- Temperature-range validation.
- Gemini service error handling.
- API route validation.
- Configuration status handling.

Gemini API calls may be mocked during automated tests. A successful mocked test does not independently verify live API connectivity.

### Frontend Production Build

```powershell
npm --prefix frontend run build
```

This checks TypeScript compilation and the Vite production build.

---

## 14. Security and Error Handling

The application includes security and validation measures designed for responsible API usage.

- API credentials are maintained in backend environment variables.
- API keys are excluded from version control.
- User input is validated before generation.
- Text-length restrictions are enforced.
- Unsupported temperature values are rejected.
- API authentication and quota errors are handled.
- Generated results are treated as untrusted content.
- Submitted code is explained but not executed.

**Important:** AI-generated content can still contain incorrect or unsupported information. Users should review generated outputs before relying on them.

---

## 15. Troubleshooting

| Problem | Suggested Solution |
|---|---|
| API Key Required | Check that the root `.env` file exists and contains a valid `GEMINI_API_KEY`. |
| Server error (502) | Check the backend terminal for the underlying Gemini or server error. |
| Invalid API key | Generate or verify the key in Google AI Studio. |
| Model unavailable | Select a Gemini model currently enabled for your API project. |
| HTTP 429 | Check API quota and rate limits before retrying. |
| Backend not starting | Check Python installation, virtual environment and backend dependencies. |
| Frontend not loading | Check npm installation and Vite terminal output. |
| CORS error | Check the backend CORS settings and frontend API proxy. |
| Input too long | Reduce the input or adjust the configured character limit if appropriate. |
| Notebook kernel error | Select the Python interpreter from the project's virtual environment. |

---

## 16. Learning Outcomes

Developing Draftroom provided practical exposure to:

- Generative AI and Large Language Model integration.
- Prompt engineering and reusable prompt templates.
- Text summarization and factual evaluation.
- Python application development.
- FastAPI backend development.
- React and TypeScript frontend development.
- API configuration and secure credential management.
- Input validation and error handling.
- Jupyter Notebook-based experimentation.
- Automated testing and project documentation.

---

## 17. Project Requirements Mapping

| Internship Requirement | Draftroom Implementation |
|---|---|
| Accept text input | AI Text Summarizer |
| Generate short summaries | Summary generation service |
| Support summary length | Short, Medium and Detailed |
| Handle empty input | Backend validation |
| Handle excessive input | Configurable character limit |
| Evaluate five examples | Evaluation Lab and Jupyter notebook |
| Explain model and prompts | Notebook documentation |
| Blog writing | Blog Writer |
| Email drafting | Email Drafter |
| Code explanation | Code Explainer |
| Social media writing | Social Media Writer |
| Temperature control | Generation settings |
| Output formatting | Paragraph, bullets, key takeaways and Markdown |

See `PROJECT_REQUIREMENTS.md` for the detailed requirement mapping.

---

## 18. Future Improvements

Potential future enhancements include:

- Export summaries and writing projects as PDF.
- Support additional document formats.
- Advanced prompt-template customisation.
- More detailed factual evaluation metrics.
- Additional language support.
- Persistent user accounts and cloud-based project history.
- Improved accessibility and keyboard navigation.

---

## 19. Author

**Developed by:** Safrin Aaliya

**Project:** Draftroom – AI Writing & Text Studio

**Programme:** Generative AI & LLM Development Internship

**Organisation:** Skill Nexis

---

## 20. Acknowledgements

Thanks to Skill Nexis for providing the Week 1 internship assignments and an opportunity to explore Generative AI, Large Language Models, prompt engineering and practical AI application development.

**Draftroom — A clearer space for better writing.**