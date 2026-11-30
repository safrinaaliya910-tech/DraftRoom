import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Clipboard,
  Trash2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { SummaryLength, OutputFormat, SummarizeResponsePayload, SavedWorkItem, ConfigStatus } from '../types';
import { draftroomApi } from '../services/api';
import { TemperatureControl } from '../components/TemperatureControl';
import { ResultToolbar } from '../components/ResultToolbar';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface SummarizerPageProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const SummarizerPage: React.FC<SummarizerPageProps> = ({
  status,
  onSaveWork,
  onShowToast,
}) => {
  const [inputText, setInputText] = useState('');
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('medium');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('paragraph');
  const [temperature, setTemperature] = useState<number>(0.7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummarizeResponsePayload | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxChars = status?.max_input_characters || 20000;
  const currentChars = inputText.length;
  const isOverLimit = currentChars > maxChars;

  // Handle file upload (.txt, .md)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      onShowToast('error', 'Unsupported File Type', 'Please upload a .txt or .md text file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setInputText(content);
        setError(null);
        onShowToast('info', 'File Loaded', `Loaded "${file.name}" (${content.length.toLocaleString()} characters)`);
      }
    };
    reader.onerror = () => {
      onShowToast('error', 'Read Error', 'Failed to read the selected file.');
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Direct paste handler
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        setError(null);
        onShowToast('info', 'Pasted from Clipboard', `${text.length.toLocaleString()} characters pasted.`);
      }
    } catch {
      onShowToast('error', 'Paste Permission', 'Please allow clipboard permissions or paste directly with Ctrl+V.');
    }
  };

  // Clear inputs
  const handleClearInput = () => {
    setInputText('');
    setError(null);
  };

  // Sample texts loader for testing
  const loadSample = (sampleType: string) => {
    if (sampleType === 'python') {
      setInputText(
        "St. Xavier's Institute of Engineering held a 3-day intensive Python programming workshop from October 12 to October 14, 2024, in its central auditorium. Organized by the Department of Computer Science in collaboration with PyData Global, the workshop attracted 145 undergraduate students across disciplines. Lead instructor Dr. Ananya Sharma introduced core Python syntax, pandas for data manipulation, and matplotlib for scientific visualization. Participants completed two practical assignments, including analyzing real-world climate datasets and building a rainfall prediction baseline model. The college provided high-performance lab workstations, and 92% of attendees received a verified certificate of completion on the final afternoon after submitting their mini-capstone projects."
      );
    } else if (sampleType === 'energy') {
      setInputText(
        "The Midwest Clean Energy Alliance hosted the 2024 Renewable Energy Awareness Expo at the Riverfront Convention Center on November 8, 2024. Over 650 municipal officials, residential homeowners, and small business operators attended the single-day summit. Keynote speaker Marcus Vance, Senior Grid Strategist at Apex Renewables, revealed that rooftop solar installations had lowered household utility costs across the county by an average of 34% over the prior twelve months. The expo featured live demonstrations of micro-inverters, residential battery backup units (10 kWh capacity), and community solar subscription models that allow renters to purchase solar shares without rooftop access. The alliance also offered free rooftop solar feasibility assessments to 180 registered property owners."
      );
    }
    setError(null);
  };

  // Generate Summary
  const handleGenerate = async () => {
    setError(null);

    // 1. Validate empty input
    if (!inputText || !inputText.trim()) {
      setError('Please provide text to summarize. Input cannot be empty or only whitespace.');
      return;
    }

    // 2. Validate oversized input
    if (isOverLimit) {
      setError(
        `Input exceeds the maximum threshold of ${maxChars.toLocaleString()} characters (${currentChars.toLocaleString()} entered). Please trim the text before summarizing.`
      );
      return;
    }

    setLoading(true);
    try {
      const response = await draftroomApi.summarize({
        text: inputText.trim(),
        length: summaryLength,
        format: outputFormat,
        temperature,
      });

      setResult(response);
      onShowToast('success', 'Summary Generated', `${response.word_count} words created with ${response.model_used}`);

      // Save to recent work
      onSaveWork({
        id: `sum-${Date.now()}`,
        type: 'summarizer',
        title: `Summary (${summaryLength})`,
        content: response.summary,
        wordCount: response.word_count,
        characterCount: response.character_count,
        model: response.model_used,
        temperature: response.temperature_used,
        createdAt: new Date().toISOString(),
        metadata: {
          length_requested: response.length_requested,
          format_requested: response.format_requested,
        },
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred during summarization.');
      onShowToast('error', 'Summarization Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Page Title & Context */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--accent-cobalt)',
            }}
          >
            Core Internship Requirement A
          </span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Week 1 AI Text Summarizer
          </span>
        </div>
        <h1 className="editorial-heading" style={{ fontSize: '32px', color: 'var(--text-primary)' }}>
          AI Text Summarizer
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '720px' }}>
          Condense lengthy articles, academic reports, and meeting transcripts into accurate, fact-grounded summaries.
          Powered by Gemini with customizable length, structural formatting, and zero-hallucination guardrails.
        </p>
      </div>

      {/* Main Grid: Input on Left/Top, Controls & Output */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        {/* Source Text Input Card */}
        <div className="editorial-card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={16} style={{ color: 'var(--accent-cobalt)' }} />
              <label htmlFor="source-text" style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Source Text
              </label>
            </div>

            {/* Quick Actions: Samples, Upload, Paste, Clear */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginRight: '4px' }}>Samples:</span>
              <button
                type="button"
                onClick={() => loadSample('python')}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '11.5px', padding: '3px 8px' }}
              >
                Python Workshop
              </button>
              <button
                type="button"
                onClick={() => loadSample('energy')}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '11.5px', padding: '3px 8px' }}
              >
                Clean Energy
              </button>

              <span style={{ color: 'var(--border-light)' }}>|</span>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".txt,.md"
                style={{ display: 'none' }}
                id="file-upload-input"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-secondary btn-sm"
                title="Upload .txt or .md document"
              >
                <Upload size={13} />
                <span>Upload</span>
              </button>

              <button
                type="button"
                onClick={handlePaste}
                className="btn btn-secondary btn-sm"
                title="Paste from clipboard"
              >
                <Clipboard size={13} />
                <span>Paste</span>
              </button>

              {inputText && (
                <button
                  type="button"
                  onClick={handleClearInput}
                  className="btn btn-ghost btn-sm"
                  title="Clear source text"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 size={13} />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <textarea
            id="source-text"
            className="form-textarea"
            placeholder="Paste or write the text you wish to summarize here... (Supports documents up to 20,000 characters)"
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (error) setError(null);
            }}
            rows={9}
            style={{
              borderColor: isOverLimit ? 'var(--status-error)' : undefined,
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          />

          {/* Character Counter & Limit Warning */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '8px',
              fontSize: '12px',
            }}
          >
            <div style={{ color: isOverLimit ? 'var(--status-error)' : 'var(--text-muted)' }}>
              {isOverLimit ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                  <AlertCircle size={13} />
                  Input exceeds maximum limit by {(currentChars - maxChars).toLocaleString()} characters.
                </span>
              ) : (
                <span>Preserves dates, numbers, facts, and causal conclusions.</span>
              )}
            </div>

            <div style={{ fontWeight: 500, color: isOverLimit ? 'var(--status-error)' : 'var(--text-muted)' }}>
              {currentChars.toLocaleString()} / {maxChars.toLocaleString()} characters
            </div>
          </div>
        </div>

        {/* Configuration Row: Length, Format, Temperature, Submit */}
        <div
          className="editorial-card"
          style={{
            padding: '20px 24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
            alignItems: 'center',
          }}
        >
          {/* Summary Length Controls */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Summary Length
            </div>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${summaryLength === 'short' ? 'active' : ''}`}
                onClick={() => setSummaryLength('short')}
              >
                Short (~50w)
              </button>
              <button
                type="button"
                className={`pill-option ${summaryLength === 'medium' ? 'active' : ''}`}
                onClick={() => setSummaryLength('medium')}
              >
                Medium (~100w)
              </button>
              <button
                type="button"
                className={`pill-option ${summaryLength === 'detailed' ? 'active' : ''}`}
                onClick={() => setSummaryLength('detailed')}
              >
                Detailed (~200w)
              </button>
            </div>
          </div>

          {/* Output Format Controls */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Output Format
            </div>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${outputFormat === 'paragraph' ? 'active' : ''}`}
                onClick={() => setOutputFormat('paragraph')}
              >
                Paragraph
              </button>
              <button
                type="button"
                className={`pill-option ${outputFormat === 'bullet_points' ? 'active' : ''}`}
                onClick={() => setOutputFormat('bullet_points')}
              >
                Bullet Points
              </button>
              <button
                type="button"
                className={`pill-option ${outputFormat === 'key_takeaways' ? 'active' : ''}`}
                onClick={() => setOutputFormat('key_takeaways')}
              >
                Key Takeaways
              </button>
            </div>
          </div>

          {/* Temperature Slider */}
          <div>
            <TemperatureControl
              value={temperature}
              onChange={setTemperature}
              disabled={loading}
            />
          </div>

          {/* Generate Button */}
          <div style={{ display: 'flex', alignItems: 'flex-end', height: '100%' }}>
            <button
              onClick={handleGenerate}
              disabled={loading || isOverLimit || !inputText.trim()}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', height: '46px' }}
            >
              {loading ? (
                <>
                  <Sparkles size={16} className="spin-icon" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            className="animate-fade-in"
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--status-error-bg)',
              border: '1px solid #F7C6C1',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}
          >
            <AlertCircle size={18} style={{ color: 'var(--status-error)', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--status-error)' }}>
                Generation Request Failed
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {error}
              </div>
            </div>
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div className="editorial-card animate-fade-in">
            <ResultToolbar
              content={result.summary}
              wordCount={result.word_count}
              characterCount={result.character_count}
              model={result.model_used}
              filenamePrefix={`summary-${result.length_requested}`}
              onClear={() => setResult(null)}
              onRegenerate={handleGenerate}
              extraControls={
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    color: 'var(--accent-cobalt)',
                    backgroundColor: 'var(--bg-surface-secondary)',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-pill)',
                  }}
                >
                  {result.length_requested} • {result.format_requested.replace('_', ' ')}
                </span>
              }
            />

            <div style={{ padding: '24px 28px', backgroundColor: 'var(--bg-surface)' }}>
              <MarkdownRenderer content={result.summary} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
