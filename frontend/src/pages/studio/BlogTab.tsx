import React, { useState } from 'react';
import { BookOpen, Sparkles, AlertCircle } from 'lucide-react';
import type { BlogRequestPayload, GenerateResponsePayload, SavedWorkItem, ConfigStatus } from '../../types';
import { draftroomApi } from '../../services/api';
import { TemperatureControl } from '../../components/TemperatureControl';
import { ResultToolbar } from '../../components/ResultToolbar';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

interface BlogTabProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const BlogTab: React.FC<BlogTabProps> = ({ onSaveWork, onShowToast }) => {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Tech-savvy professionals and learners');
  const [keywords, setKeywords] = useState('');
  const [tone, setTone] = useState<BlogRequestPayload['tone']>('Informative');
  const [length, setLength] = useState<BlogRequestPayload['length']>('Medium');
  const [outputStyle, setOutputStyle] = useState<BlogRequestPayload['output_style']>('markdown');
  const [instructions, setInstructions] = useState('');
  const [temperature, setTemperature] = useState(0.7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponsePayload | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please provide a blog topic or working title.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await draftroomApi.generateBlog({
        topic: topic.trim(),
        target_audience: audience.trim(),
        keywords: keywords.trim(),
        tone,
        length,
        output_style: outputStyle,
        additional_instructions: instructions.trim(),
        temperature,
      });

      setResult(response);
      onShowToast('success', 'Blog Draft Generated', `${response.word_count} words created with ${response.model_used}`);

      onSaveWork({
        id: `blog-${Date.now()}`,
        type: 'blog',
        title: topic.trim(),
        content: response.result,
        wordCount: response.word_count,
        characterCount: response.character_count,
        model: response.model_used,
        temperature: response.temperature_used,
        createdAt: new Date().toISOString(),
        metadata: { tone, length, outputStyle },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to generate blog article.');
      onShowToast('error', 'Generation Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      {/* Form Input Card */}
      <div className="editorial-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <BookOpen size={18} style={{ color: 'var(--accent-cobalt)' }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Blog Article Architect
            </h3>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Generates structured articles complete with headlines, introductory hook, section headings, and conclusion.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Topic */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="blog-topic">
              <span>Blog Topic or Core Premise *</span>
            </label>
            <input
              id="blog-topic"
              className="form-input"
              placeholder="e.g., Why Static Typing in Python Enhances Team Velocity"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          {/* Target Audience */}
          <div className="form-group">
            <label className="form-label" htmlFor="blog-audience">Target Readership</label>
            <input
              id="blog-audience"
              className="form-input"
              placeholder="e.g., Senior engineers, aspiring data scientists"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />
          </div>

          {/* Keywords */}
          <div className="form-group">
            <label className="form-label" htmlFor="blog-keywords">Main Keywords</label>
            <input
              id="blog-keywords"
              className="form-input"
              placeholder="e.g., type hinting, mypy, code maintainability"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
            />
          </div>

          {/* Tone */}
          <div className="form-group">
            <label className="form-label" htmlFor="blog-tone">Writing Tone</label>
            <select
              id="blog-tone"
              className="form-select"
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
            >
              <option value="Informative">Informative</option>
              <option value="Professional">Professional</option>
              <option value="Conversational">Conversational</option>
              <option value="Educational">Educational</option>
              <option value="Friendly">Friendly</option>
            </select>
          </div>

          {/* Desired Length */}
          <div className="form-group">
            <label className="form-label">Desired Article Length</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${length === 'Short' ? 'active' : ''}`}
                onClick={() => setLength('Short')}
              >
                Short (400w)
              </button>
              <button
                type="button"
                className={`pill-option ${length === 'Medium' ? 'active' : ''}`}
                onClick={() => setLength('Medium')}
              >
                Medium (800w)
              </button>
              <button
                type="button"
                className={`pill-option ${length === 'Long' ? 'active' : ''}`}
                onClick={() => setLength('Long')}
              >
                Long (1200w)
              </button>
            </div>
          </div>

          {/* Output Format Style */}
          <div className="form-group">
            <label className="form-label">Output Formatting</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${outputStyle === 'markdown' ? 'active' : ''}`}
                onClick={() => setOutputStyle('markdown')}
              >
                Markdown Headings
              </button>
              <button
                type="button"
                className={`pill-option ${outputStyle === 'plain_text' ? 'active' : ''}`}
                onClick={() => setOutputStyle('plain_text')}
              >
                Plain Text
              </button>
            </div>
          </div>

          {/* Additional Guidance */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="blog-instructions">Additional Instructions (Optional)</label>
            <textarea
              id="blog-instructions"
              className="form-textarea"
              rows={3}
              placeholder="e.g., Include a real-world debugging story, highlight code review benefits, avoid clickbait clichés."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
        </div>

        {/* Temperature & Action */}
        <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <TemperatureControl value={temperature} onChange={setTemperature} disabled={loading} />

          <button
            onClick={handleGenerate}
            disabled={loading || !topic.trim()}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', height: '46px' }}
          >
            {loading ? (
              <>
                <Sparkles size={16} className="spin-icon" />
                <span>Composing Article...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generate Blog Article</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Message */}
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
              Generation Failed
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
            filenamePrefix="blog-draft"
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
