import React, { useState } from 'react';
import { Mail, Sparkles, AlertCircle, Copy, Check } from 'lucide-react';
import type { EmailRequestPayload, GenerateResponsePayload, SavedWorkItem, ConfigStatus } from '../../types';
import { draftroomApi } from '../../services/api';
import { TemperatureControl } from '../../components/TemperatureControl';
import { ResultToolbar } from '../../components/ResultToolbar';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

interface EmailTabProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const EmailTab: React.FC<EmailTabProps> = ({ onSaveWork, onShowToast }) => {
  const [purpose, setPurpose] = useState('');
  const [recipient, setRecipient] = useState('');
  const [mainPoints, setMainPoints] = useState('');
  const [tone, setTone] = useState<EmailRequestPayload['tone']>('Professional');
  const [length, setLength] = useState<EmailRequestPayload['length']>('Medium');
  const [instructions, setInstructions] = useState('');
  const [temperature, setTemperature] = useState(0.7);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponsePayload | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);

  // Extract Subject line if present in result
  const extractSubjectLine = (text: string): string => {
    const match = text.match(/Subject:\s*(.*)/i);
    return match ? match[1].trim() : '';
  };

  const handleCopySubjectOnly = async () => {
    if (!result) return;
    const subject = extractSubjectLine(result.result);
    if (!subject) {
      onShowToast('info', 'No Subject', 'Could not locate a separate "Subject:" line in the email.');
      return;
    }

    try {
      await navigator.clipboard.writeText(subject);
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2000);
      onShowToast('success', 'Subject Copied', `"${subject}" copied to clipboard.`);
    } catch {
      onShowToast('error', 'Clipboard Error', 'Failed to copy subject line.');
    }
  };

  const handleGenerate = async () => {
    if (!purpose.trim() || !recipient.trim() || !mainPoints.trim()) {
      setError('Please provide the email purpose, recipient role, and main points.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await draftroomApi.generateEmail({
        purpose: purpose.trim(),
        recipient: recipient.trim(),
        main_points: mainPoints.trim(),
        tone,
        length,
        additional_instructions: instructions.trim(),
        temperature,
      });

      setResult(response);
      onShowToast('success', 'Email Drafted', `${response.word_count} words created with ${response.model_used}`);

      onSaveWork({
        id: `email-${Date.now()}`,
        type: 'email',
        title: `Email: ${purpose.trim()}`,
        content: response.result,
        wordCount: response.word_count,
        characterCount: response.character_count,
        model: response.model_used,
        temperature: response.temperature_used,
        createdAt: new Date().toISOString(),
        metadata: { recipient, tone, length },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to draft email.');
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
          <Mail size={18} style={{ color: 'var(--accent-cobalt)' }} />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Executive Email Drafter
            </h3>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Drafts natural, well-formatted correspondence with appropriate salutations, cohesive body paragraphs, and clear next steps.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Purpose */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="email-purpose">Email Purpose / Goal *</label>
            <input
              id="email-purpose"
              className="form-input"
              placeholder="e.g., Requesting a 15-minute briefing to review Draftroom project milestones"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>

          {/* Recipient */}
          <div className="form-group">
            <label className="form-label" htmlFor="email-recipient">Recipient Name or Role *</label>
            <input
              id="email-recipient"
              className="form-input"
              placeholder="e.g., Sarah Chen, VP of Engineering"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </div>

          {/* Tone */}
          <div className="form-group">
            <label className="form-label" htmlFor="email-tone">Tone</label>
            <select
              id="email-tone"
              className="form-select"
              value={tone}
              onChange={(e) => setTone(e.target.value as any)}
            >
              <option value="Professional">Professional</option>
              <option value="Formal">Formal</option>
              <option value="Friendly">Friendly</option>
              <option value="Respectful">Respectful</option>
            </select>
          </div>

          {/* Main Points */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="email-points">Key Points / Action Items to Cover *</label>
            <textarea
              id="email-points"
              className="form-textarea"
              rows={4}
              placeholder="1. Completed the Week 1 AI text summarizer notebook and test suite.&#10;2. Configured the FastAPI server with Google GenAI SDK.&#10;3. Requesting a review slot on Thursday afternoon."
              value={mainPoints}
              onChange={(e) => setMainPoints(e.target.value)}
            />
          </div>

          {/* Length Preference */}
          <div className="form-group">
            <label className="form-label">Length Preference</label>
            <div className="pill-selector">
              <button
                type="button"
                className={`pill-option ${length === 'Short' ? 'active' : ''}`}
                onClick={() => setLength('Short')}
              >
                Short (Concise)
              </button>
              <button
                type="button"
                className={`pill-option ${length === 'Medium' ? 'active' : ''}`}
                onClick={() => setLength('Medium')}
              >
                Medium (Standard)
              </button>
              <button
                type="button"
                className={`pill-option ${length === 'Detailed' ? 'active' : ''}`}
                onClick={() => setLength('Detailed')}
              >
                Detailed (Thorough)
              </button>
            </div>
          </div>

          {/* Additional Guidance */}
          <div className="form-group">
            <label className="form-label" htmlFor="email-instructions">Special Instructions</label>
            <input
              id="email-instructions"
              className="form-input"
              placeholder="e.g., Emphasize no preparation required from recipient."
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
            disabled={loading || !purpose.trim() || !recipient.trim() || !mainPoints.trim()}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', height: '46px' }}
          >
            {loading ? (
              <>
                <Sparkles size={16} className="spin-icon" />
                <span>Drafting Correspondence...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generate Email Draft</span>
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
              Drafting Failed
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
            filenamePrefix="email-draft"
            onClear={() => setResult(null)}
            onRegenerate={handleGenerate}
            extraControls={
              <button
                onClick={handleCopySubjectOnly}
                className="btn btn-secondary btn-sm"
                title="Copy only the subject line"
              >
                {copiedSubject ? <Check size={13} style={{ color: 'var(--status-success)' }} /> : <Copy size={13} />}
                <span>{copiedSubject ? 'Subject Copied' : 'Copy Subject Only'}</span>
              </button>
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
