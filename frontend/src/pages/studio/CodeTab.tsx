import React, { useState } from 'react';
import { Code, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';
import type { CodeRequestPayload, GenerateResponsePayload, SavedWorkItem, ConfigStatus } from '../../types';
import { draftroomApi } from '../../services/api';
import { TemperatureControl } from '../../components/TemperatureControl';
import { ResultToolbar } from '../../components/ResultToolbar';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

interface CodeTabProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

const SAMPLE_PYTHON = `def calculate_fact_coverage(reference_facts: list[str], summary_text: str) -> float:
    """Computes reference fact keyword coverage heuristic."""
    if not reference_facts:
        return 100.0

    summary_lower = summary_text.lower()
    matched = 0
    for fact in reference_facts:
        keywords = [w.lower() for w in fact.split() if len(w) >= 4]
        if any(kw in summary_lower for kw in keywords):
            matched += 1

    return round((matched / len(reference_facts)) * 100, 1)`;

export const CodeTab: React.FC<CodeTabProps> = ({ onSaveWork, onShowToast }) => {
  const [code, setCode] = useState(SAMPLE_PYTHON);
  const [language, setLanguage] = useState<CodeRequestPayload['language']>('Python');
  const [level, setLevel] = useState<CodeRequestPayload['level']>('Intermediate');
  const [style, setStyle] = useState<CodeRequestPayload['style']>('Step-by-step explanation');
  const [temperature, setTemperature] = useState(0.4);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponsePayload | null>(null);

  const handleGenerate = async () => {
    if (!code.trim()) {
      setError('Please paste or write code to analyze.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await draftroomApi.explainCode({
        code: code.trim(),
        language,
        level,
        style,
        temperature,
      });

      setResult(response);
      onShowToast('success', 'Code Analyzed', `${response.word_count} words created with ${response.model_used}`);

      onSaveWork({
        id: `code-${Date.now()}`,
        type: 'code',
        title: `${language} Analysis: ${style}`,
        content: response.result,
        wordCount: response.word_count,
        characterCount: response.character_count,
        model: response.model_used,
        temperature: response.temperature_used,
        createdAt: new Date().toISOString(),
        metadata: { language, level, style },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to explain code.');
      onShowToast('error', 'Analysis Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      {/* Code Input Card */}
      <div className="editorial-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={18} style={{ color: 'var(--accent-cobalt)' }} />
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Code Explainer & Logic Breakdown
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                Analyzes submitted code line-by-line, explaining algorithms, state transformations, and edge cases.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setCode(SAMPLE_PYTHON)}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '11.5px' }}
            >
              Reset Sample Code
            </button>
            <button
              type="button"
              onClick={() => setCode('')}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Code Editor Area */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label className="form-label" htmlFor="code-input">
            <span>Source Code *</span>
            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Non-executable analysis mode
            </span>
          </label>
          <textarea
            id="code-input"
            className="form-textarea form-textarea-code"
            rows={10}
            placeholder="// Paste code here..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />
        </div>

        {/* Parameters Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {/* Language Selector */}
          <div className="form-group">
            <label className="form-label" htmlFor="code-lang">Programming Language</label>
            <select
              id="code-lang"
              className="form-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
            >
              <option value="Python">Python</option>
              <option value="JavaScript">JavaScript</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Java">Java</option>
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="HTML">HTML</option>
              <option value="CSS">CSS</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Explanation Level */}
          <div className="form-group">
            <label className="form-label">Explanation Level</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${level === 'Beginner' ? 'active' : ''}`}
                onClick={() => setLevel('Beginner')}
              >
                Beginner
              </button>
              <button
                type="button"
                className={`pill-option ${level === 'Intermediate' ? 'active' : ''}`}
                onClick={() => setLevel('Intermediate')}
              >
                Intermediate
              </button>
              <button
                type="button"
                className={`pill-option ${level === 'Advanced' ? 'active' : ''}`}
                onClick={() => setLevel('Advanced')}
              >
                Advanced
              </button>
            </div>
          </div>

          {/* Explanation Style */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Explanation Style</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${style === 'Overall explanation' ? 'active' : ''}`}
                onClick={() => setStyle('Overall explanation')}
              >
                Overall Summary
              </button>
              <button
                type="button"
                className={`pill-option ${style === 'Step-by-step explanation' ? 'active' : ''}`}
                onClick={() => setStyle('Step-by-step explanation')}
              >
                Step-by-Step
              </button>
              <button
                type="button"
                className={`pill-option ${style === 'Line-by-line explanation' ? 'active' : ''}`}
                onClick={() => setStyle('Line-by-line explanation')}
              >
                Line-by-Line
              </button>
              <button
                type="button"
                className={`pill-option ${style === 'Key functions and logic' ? 'active' : ''}`}
                onClick={() => setStyle('Key functions and logic')}
              >
                Key Functions & Logic
              </button>
            </div>
          </div>
        </div>

        {/* Temperature & Action */}
        <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <TemperatureControl value={temperature} onChange={setTemperature} disabled={loading} />

          <button
            onClick={handleGenerate}
            disabled={loading || !code.trim()}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', height: '46px' }}
          >
            {loading ? (
              <>
                <Sparkles size={16} className="spin-icon" />
                <span>Analyzing Code Structure...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Explain Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Security notice */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          color: 'var(--text-muted)',
          padding: '0 4px',
        }}
      >
        <ShieldAlert size={14} style={{ color: 'var(--accent-cobalt)' }} />
        <span>
          Draftroom operates strictly in analytical mode: submitted code is never executed, sandboxed, or run on servers.
        </span>
      </div>

      {/* Error */}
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
              Analysis Failed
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
            content={result.result}
            wordCount={result.word_count}
            characterCount={result.character_count}
            model={result.model_used}
            filenamePrefix={`code-explanation-${language.toLowerCase()}`}
            onClear={() => setResult(null)}
            onRegenerate={handleGenerate}
          />
          <div style={{ padding: '28px', backgroundColor: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.result} />
          </div>
        </div>
      )}
    </div>
  );
};
