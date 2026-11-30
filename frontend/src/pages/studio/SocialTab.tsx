import React, { useState } from 'react';
import { Share2, Sparkles, AlertCircle, Hash } from 'lucide-react';
import type { SocialRequestPayload, GenerateResponsePayload, SavedWorkItem, ConfigStatus } from '../../types';
import { draftroomApi } from '../../services/api';
import { TemperatureControl } from '../../components/TemperatureControl';
import { ResultToolbar } from '../../components/ResultToolbar';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

interface SocialTabProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const SocialTab: React.FC<SocialTabProps> = ({ onSaveWork, onShowToast }) => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<SocialRequestPayload['platform']>('LinkedIn');
  const [audience, setAudience] = useState('');
  const [mainMessage, setMainMessage] = useState('');
  const [tone, setTone] = useState('Professional');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [length, setLength] = useState<SocialRequestPayload['length']>('Medium');
  const [temperature, setTemperature] = useState(0.7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponsePayload | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim() || !mainMessage.trim()) {
      setError('Please provide both the post topic and central message.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await draftroomApi.generateSocial({
        topic: topic.trim(),
        platform,
        target_audience: audience.trim(),
        main_message: mainMessage.trim(),
        tone,
        include_hashtags: includeHashtags,
        length,
        temperature,
      });

      setResult(response);
      onShowToast('success', 'Social Post Created', `Optimized for ${platform} using ${response.model_used}`);

      onSaveWork({
        id: `social-${Date.now()}`,
        type: 'social',
        title: `${platform} Post: ${topic.trim()}`,
        content: response.result,
        wordCount: response.word_count,
        characterCount: response.character_count,
        model: response.model_used,
        temperature: response.temperature_used,
        createdAt: new Date().toISOString(),
        metadata: { platform, tone, includeHashtags, length },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to generate social media post.');
      onShowToast('error', 'Generation Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
      {/* Form Card */}
      <div className="editorial-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Share2 size={18} style={{ color: 'var(--accent-cobalt)' }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Social Media Post Generator
            </h3>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Crafts platform-native copy tailored for LinkedIn thought leadership, Instagram captions, X threads, or Facebook updates.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Topic */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="social-topic">Post Topic *</label>
            <input
              id="social-topic"
              className="form-input"
              placeholder="e.g., Unveiling our new open-source summarization benchmark suite"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          {/* Platform Selector */}
          <div className="form-group">
            <label className="form-label">Platform Destination</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${platform === 'LinkedIn' ? 'active' : ''}`}
                onClick={() => setPlatform('LinkedIn')}
              >
                LinkedIn
              </button>
              <button
                type="button"
                className={`pill-option ${platform === 'Instagram' ? 'active' : ''}`}
                onClick={() => setPlatform('Instagram')}
              >
                Instagram
              </button>
              <button
                type="button"
                className={`pill-option ${platform === 'X' ? 'active' : ''}`}
                onClick={() => setPlatform('X')}
              >
                X (Twitter)
              </button>
              <button
                type="button"
                className={`pill-option ${platform === 'Facebook' ? 'active' : ''}`}
                onClick={() => setPlatform('Facebook')}
              >
                Facebook
              </button>
            </div>
          </div>

          {/* Tone */}
          <div className="form-group">
            <label className="form-label" htmlFor="social-tone">Post Tone</label>
            <select
              id="social-tone"
              className="form-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              <option value="Professional">Professional & Insightful</option>
              <option value="Engaging">Engaging & Conversational</option>
              <option value="Inspiring">Inspiring & Visionary</option>
              <option value="Casual">Casual & Relatable</option>
              <option value="Bold">Bold & Direct</option>
            </select>
          </div>

          {/* Main Message */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="social-message">Central Message / Takeaway *</label>
            <textarea
              id="social-message"
              className="form-textarea"
              rows={3}
              placeholder="e.g., We evaluated 5 distinct summarization scenarios on factual precision. Grounding prompts eliminated 90% of unsupported assertions."
              value={mainMessage}
              onChange={(e) => setMainMessage(e.target.value)}
            />
          </div>

          {/* Target Audience */}
          <div className="form-group">
            <label className="form-label" htmlFor="social-audience">Target Platform Audience</label>
            <input
              id="social-audience"
              className="form-input"
              placeholder="e.g., AI practitioners, software founders"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />
          </div>

          {/* Length & Hashtag Toggle */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="form-label">Post Length</label>
              <div className="pill-selector">
                <button
                  type="button"
                  className={`pill-option ${length === 'Short' ? 'active' : ''}`}
                  onClick={() => setLength('Short')}
                >
                  Short
                </button>
                <button
                  type="button"
                  className={`pill-option ${length === 'Medium' ? 'active' : ''}`}
                  onClick={() => setLength('Medium')}
                >
                  Medium
                </button>
                <button
                  type="button"
                  className={`pill-option ${length === 'Long' ? 'active' : ''}`}
                  onClick={() => setLength('Long')}
                >
                  Long
                </button>
              </div>
            </div>

            {/* Hashtag toggle checkbox */}
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-soft)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-primary)',
                height: '38px',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={(e) => setIncludeHashtags(e.target.checked)}
                style={{ accentColor: 'var(--accent-cobalt)', width: '15px', height: '15px', cursor: 'pointer' }}
              />
              <Hash size={14} style={{ color: 'var(--accent-cobalt)' }} />
              <span>Include Hashtags</span>
            </label>
          </div>
        </div>

        {/* Temperature & Action */}
        <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <TemperatureControl value={temperature} onChange={setTemperature} disabled={loading} />

          <button
            onClick={handleGenerate}
            disabled={loading || !topic.trim() || !mainMessage.trim()}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', height: '46px' }}
          >
            {loading ? (
              <>
                <Sparkles size={16} className="spin-icon" />
                <span>Crafting Platform Copy...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generate {platform} Post</span>
              </>
            )}
          </button>
        </div>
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
            filenamePrefix={`social-${platform.toLowerCase()}`}
            onClear={() => setResult(null)}
            onRegenerate={handleGenerate}
            extraControls={
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: 'var(--accent-cobalt)',
                  backgroundColor: 'var(--bg-surface-secondary)',
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-pill)',
                }}
              >
                {platform} • {includeHashtags ? 'Hashtags On' : 'No Hashtags'}
              </span>
            }
          />
          <div style={{ padding: '28px', backgroundColor: 'var(--bg-surface)' }}>
            <MarkdownRenderer content={result.result} />
          </div>
        </div>
      )}
    </div>
  );
};
