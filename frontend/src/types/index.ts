export type MainNavigationTab = 'studio' | 'summarizer' | 'evaluation' | 'recent' | 'about';

export type StudioTab = 'blog' | 'email' | 'code' | 'social';

export type SummaryLength = 'short' | 'medium' | 'detailed';
export type OutputFormat = 'paragraph' | 'bullet_points' | 'key_takeaways';

export interface SummarizeRequestPayload {
  text: string;
  length: SummaryLength;
  format: OutputFormat;
  temperature: number;
}

export interface SummarizeResponsePayload {
  summary: string;
  word_count: number;
  character_count: number;
  model_used: string;
  length_requested: string;
  format_requested: string;
  temperature_used: number;
  success: boolean;
  message?: string;
}

export interface BlogRequestPayload {
  topic: string;
  target_audience?: string;
  keywords?: string;
  tone: 'Professional' | 'Informative' | 'Conversational' | 'Educational' | 'Friendly';
  length: 'Short' | 'Medium' | 'Long';
  additional_instructions?: string;
  output_style: 'markdown' | 'plain_text';
  temperature: number;
}

export interface EmailRequestPayload {
  purpose: string;
  recipient: string;
  main_points: string;
  tone: 'Formal' | 'Professional' | 'Friendly' | 'Respectful';
  length: 'Short' | 'Medium' | 'Detailed';
  additional_instructions?: string;
  temperature: number;
}

export interface CodeRequestPayload {
  code: string;
  language: 'Python' | 'JavaScript' | 'TypeScript' | 'Java' | 'C' | 'C++' | 'HTML' | 'CSS' | 'Other';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  style: 'Overall explanation' | 'Step-by-step explanation' | 'Line-by-line explanation' | 'Key functions and logic';
  temperature: number;
}

export interface SocialRequestPayload {
  topic: string;
  platform: 'LinkedIn' | 'Instagram' | 'X' | 'Facebook';
  target_audience?: string;
  main_message: string;
  tone: string;
  include_hashtags: boolean;
  length: 'Short' | 'Medium' | 'Long';
  temperature: number;
}

export interface GenerateResponsePayload {
  mode: string;
  result: string;
  word_count: number;
  character_count: number;
  model_used: string;
  temperature_used: number;
  metadata?: Record<string, any>;
  success: boolean;
  message?: string;
}

export interface SavedWorkItem {
  id: string;
  type: 'summarizer' | 'blog' | 'email' | 'code' | 'social';
  title: string;
  content: string;
  wordCount: number;
  characterCount: number;
  model: string;
  temperature: number;
  createdAt: string;
  metadata?: Record<string, any>;
}

export interface EvaluationCase {
  id: string;
  topic: string;
  title: string;
  passage: string;
  reference_facts: string[];
  expected_key_points: string[];
}

export interface EvaluationCaseResult {
  id: string;
  topic: string;
  title: string;
  passage: string;
  reference_facts: string[];
  expected_key_points: string[];
  summary: string;
  word_count: number;
  model_used: string;
  fact_coverage_score: number;
  matched_facts: string[];
  missing_facts_hints: string[];
  // Human evaluator additions
  humanReview?: 'accurate' | 'partially_accurate' | 'inaccurate';
  humanNotes?: string;
}

export interface EvaluationRunResponse {
  results: EvaluationCaseResult[];
  total_evaluated: number;
  model_used: string;
  temperature_used: number;
  timestamp: string;
}

export interface ConfigStatus {
  is_configured: boolean;
  model: string;
  max_input_characters: number;
  masked_key: string;
  version: string;
  project_name: string;
  tagline: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
