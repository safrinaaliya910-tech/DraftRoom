import type {
  ConfigStatus,
  SummarizeRequestPayload,
  SummarizeResponsePayload,
  BlogRequestPayload,
  EmailRequestPayload,
  CodeRequestPayload,
  SocialRequestPayload,
  GenerateResponsePayload,
  EvaluationCase,
  EvaluationRunResponse,
} from '../types';

const BASE_URL = '/api';

class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!res.ok) {
      let errorMsg = `Server error (${res.status})`;
      try {
        const body = await res.json();
        if (body.detail) {
          if (typeof body.detail === 'string') {
            errorMsg = body.detail;
          } else if (Array.isArray(body.detail)) {
            // Pydantic validation error array
            errorMsg = body.detail.map((e: any) => e.msg || JSON.stringify(e)).join('; ');
          }
        }
      } catch {
        // Non-JSON error body fallback
        const text = await res.text().catch(() => '');
        if (text) errorMsg = text;
      }
      throw new ApiError(errorMsg, res.status);
    }

    return (await res.json()) as T;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network / offline error
    throw new ApiError(
      'Unable to connect to Draftroom backend service. Please check that the Python server is running on port 8000.',
      0
    );
  }
}

export const draftroomApi = {
  // Config & Health
  async getConfigStatus(): Promise<ConfigStatus> {
    return request<ConfigStatus>('/config/status');
  },

  async getHealth(): Promise<{ status: string; gemini_configured: boolean; active_model: string }> {
    return request('/health');
  },

  // Feature One: AI Text Summarizer
  async summarize(payload: SummarizeRequestPayload): Promise<SummarizeResponsePayload> {
    return request<SummarizeResponsePayload>('/summarize', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Feature Two: Blog Writer
  async generateBlog(payload: BlogRequestPayload): Promise<GenerateResponsePayload> {
    return request<GenerateResponsePayload>('/generate/blog', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Feature Three: Email Drafter
  async generateEmail(payload: EmailRequestPayload): Promise<GenerateResponsePayload> {
    return request<GenerateResponsePayload>('/generate/email', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Feature Four: Code Explainer
  async explainCode(payload: CodeRequestPayload): Promise<GenerateResponsePayload> {
    return request<GenerateResponsePayload>('/generate/code', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Feature Five: Social Media Writer
  async generateSocial(payload: SocialRequestPayload): Promise<GenerateResponsePayload> {
    return request<GenerateResponsePayload>('/generate/social', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Feature Six: Evaluation Lab
  async getEvaluationCases(): Promise<EvaluationCase[]> {
    return request<EvaluationCase[]>('/evaluate/cases');
  },

  async runEvaluations(params?: {
    case_ids?: string[];
    length?: string;
    format?: string;
    temperature?: number;
  }): Promise<EvaluationRunResponse> {
    return request<EvaluationRunResponse>('/evaluate/run', {
      method: 'POST',
      body: JSON.stringify(params || {}),
    });
  },
};
