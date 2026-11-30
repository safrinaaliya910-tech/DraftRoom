import React, { useState, useEffect } from 'react';
import {
  Play,
  FileCode,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { EvaluationCase, EvaluationCaseResult, ConfigStatus } from '../types';
import { draftroomApi } from '../services/api';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface EvaluationLabPageProps {
  status: ConfigStatus | null;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const EvaluationLabPage: React.FC<EvaluationLabPageProps> = ({
  status,
  onShowToast,
}) => {
  const [cases, setCases] = useState<EvaluationCase[]>([]);
  const [results, setResults] = useState<EvaluationCaseResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Expanded card state
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);

  // Human reviews stored in local storage: { [caseId]: { rating: 'accurate' | 'partially_accurate' | 'inaccurate', notes: string } }
  const [reviews, setReviews] = useLocalStorage<Record<string, { rating: string; notes: string }>>(
    'draftroom_evaluation_reviews',
    {}
  );

  // Saved evaluation run results in local storage
  const [savedRun, setSavedRun] = useLocalStorage<EvaluationCaseResult[]>(
    'draftroom_last_eval_results',
    []
  );

  // Load built-in cases on mount
  useEffect(() => {
    async function loadCases() {
      try {
        const data = await draftroomApi.getEvaluationCases();
        setCases(data);
        if (data.length > 0 && !expandedCaseId) {
          setExpandedCaseId(data[0].id);
        }
      } catch (err: any) {
        console.error('Failed to load evaluation cases:', err);
      }
    }
    loadCases();

    if (savedRun && savedRun.length > 0) {
      setResults(savedRun);
    }
  }, []);

  // Run all five evaluations
  const handleRunAllEvaluations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await draftroomApi.runEvaluations({
        length: 'medium',
        format: 'paragraph',
        temperature: 0.3, // Lower temperature for evaluation accuracy
      });

      setResults(response.results);
      setSavedRun(response.results);
      onShowToast(
        'success',
        'Evaluation Completed',
        `Evaluated 5 test scenarios using ${response.model_used}`
      );
    } catch (err: any) {
      setError(err.message || 'Failed to complete evaluation run.');
      onShowToast('error', 'Evaluation Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Update human review for a case
  const handleUpdateRating = (caseId: string, rating: 'accurate' | 'partially_accurate' | 'inaccurate') => {
    setReviews((prev) => ({
      ...prev,
      [caseId]: {
        rating,
        notes: prev[caseId]?.notes || '',
      },
    }));
  };

  const handleUpdateNotes = (caseId: string, notes: string) => {
    setReviews((prev) => ({
      ...prev,
      [caseId]: {
        rating: prev[caseId]?.rating || 'accurate',
        notes,
      },
    }));
  };

  // Evaluation summary statistics
  const totalCases = cases.length || 5;
  const evaluatedCount = results.length;
  const reviewValues = Object.values(reviews);
  const accurateCount = reviewValues.filter((r) => r.rating === 'accurate').length;
  const partialCount = reviewValues.filter((r) => r.rating === 'partially_accurate').length;
  const inaccurateCount = reviewValues.filter((r) => r.rating === 'inaccurate').length;

  // Export as JSON
  const handleExportJSON = () => {
    const exportData = {
      title: 'Draftroom AI Studio — Factual Summarization Benchmark Report',
      evaluated_at: new Date().toISOString(),
      model: status?.model || 'gemini-2.5-flash',
      summary_statistics: {
        total_cases: totalCases,
        evaluated_with_gemini: evaluatedCount,
        human_ratings: {
          accurate: accurateCount,
          partially_accurate: partialCount,
          inaccurate: inaccurateCount,
        },
      },
      cases: (results.length > 0 ? results : cases).map((c) => {
        const review = reviews[c.id];
        return {
          id: c.id,
          topic: c.topic,
          title: c.title,
          source_passage: c.passage,
          reference_facts: c.reference_facts,
          expected_key_points: c.expected_key_points,
          generated_summary: 'summary' in c ? (c as EvaluationCaseResult).summary : null,
          fact_coverage_score: 'fact_coverage_score' in c ? (c as EvaluationCaseResult).fact_coverage_score : null,
          human_evaluation: {
            verdict: review?.rating || 'unreviewed',
            notes: review?.notes || '',
          },
        };
      }),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `draftroom-eval-results-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast('info', 'Exported JSON', 'Evaluation report downloaded.');
  };

  // Export as Markdown Report
  const handleExportMarkdown = () => {
    let md = `# Draftroom AI Studio — Factual Summarization Benchmark Report\n\n`;
    md += `**Date:** ${new Date().toLocaleDateString()} | **Model:** ${status?.model || 'gemini-2.5-flash'}\n\n`;
    md += `## 1. Summary Statistics\n\n`;
    md += `- **Total Cases:** ${totalCases}\n`;
    md += `- **Human Verdicts:** Accurate: ${accurateCount} | Partially Accurate: ${partialCount} | Inaccurate: ${inaccurateCount}\n\n`;
    md += `---\n\n## 2. Test Case Breakdown\n\n`;

    (results.length > 0 ? results : cases).forEach((c, idx) => {
      const review = reviews[c.id];
      const summary = 'summary' in c ? (c as EvaluationCaseResult).summary : 'Not yet executed';
      const coverage = 'fact_coverage_score' in c ? `${(c as EvaluationCaseResult).fact_coverage_score}%` : 'N/A';

      md += `### ${idx + 1}. [${c.id}] ${c.title} (${c.topic})\n\n`;
      md += `**Source Passage:**\n> ${c.passage}\n\n`;
      md += `**Generated Gemini Summary:**\n> ${summary}\n\n`;
      md += `**Deterministic Coverage Score:** ${coverage}\n\n`;
      md += `**Human Review Verdict:** **${(review?.rating || 'Pending Review').toUpperCase()}**\n\n`;
      md += `**Evaluator Notes:** ${review?.notes || 'No notes logged.'}\n\n`;
      md += `**Reference Facts:**\n`;
      c.reference_facts.forEach((f) => {
        md += `- ${f}\n`;
      });
      md += `\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `draftroom-eval-report-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast('info', 'Exported Markdown', 'Evaluation markdown report downloaded.');
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Title & Overview */}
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
            Week 1 PDF Requirement
          </span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Factual Accuracy Benchmark Suite
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="editorial-heading" style={{ fontSize: '32px', color: 'var(--text-primary)' }}>
              Evaluation Lab
            </h1>
            <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '750px' }}>
              Benchmark text summarization against five realistic scenarios. Inspect reference facts, evaluate factual
              truthfulness, detect omitted details, and record human reviewer decisions.
            </p>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={handleExportJSON}
              className="btn btn-secondary btn-sm"
              title="Export results as JSON"
            >
              <FileCode size={13} />
              <span>Export JSON</span>
            </button>
            <button
              onClick={handleExportMarkdown}
              className="btn btn-secondary btn-sm"
              title="Export results as Markdown"
            >
              <FileText size={13} />
              <span>Export Markdown</span>
            </button>
            <button
              onClick={handleRunAllEvaluations}
              disabled={loading}
              className="btn btn-primary"
              style={{ padding: '9px 18px' }}
            >
              {loading ? (
                <>
                  <Sparkles size={15} className="spin-icon" />
                  <span>Evaluating 5 Scenarios...</span>
                </>
              ) : (
                <>
                  <Play size={15} />
                  <span>Run All Five Evaluations</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Dashboard Banner */}
      <div
        className="editorial-card"
        style={{
          padding: '18px 24px',
          marginBottom: '28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          backgroundColor: 'var(--bg-surface-soft)',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Benchmark Cases</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
            {cases.length || 5}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {evaluatedCount > 0 ? `${evaluatedCount} executed with Gemini` : 'Ready to execute'}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Marked Accurate</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--status-success)', marginTop: '2px' }}>
            {accurateCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Verified against source facts
          </div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Partially Accurate</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--status-warning)', marginTop: '2px' }}>
            {partialCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Minor omissions / phrasing
          </div>
        </div>

        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Marked Inaccurate</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--status-error)', marginTop: '2px' }}>
            {inaccurateCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Hallucination or distortion
          </div>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div
          className="animate-fade-in"
          style={{
            padding: '14px 18px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--status-error-bg)',
            border: '1px solid #F7C6C1',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          <AlertCircle size={18} style={{ color: 'var(--status-error)', marginTop: '2px', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--status-error)' }}>
              Evaluation Execution Stopped
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {error}
            </div>
          </div>
        </div>
      )}

      {/* Cases Accordion / Stack */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {(results.length > 0 ? results : cases).map((item) => {
          const isResult = 'summary' in item;
          const caseResult = isResult ? (item as EvaluationCaseResult) : null;
          const review = reviews[item.id] || { rating: 'accurate', notes: '' };
          const isExpanded = expandedCaseId === item.id;

          return (
            <div
              key={item.id}
              className="editorial-card"
              style={{
                borderLeft: `4px solid ${
                  review.rating === 'accurate'
                    ? 'var(--status-success)'
                    : review.rating === 'partially_accurate'
                    ? 'var(--status-warning)'
                    : 'var(--status-error)'
                }`,
              }}
            >
              {/* Header Row */}
              <div
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-surface)',
                }}
                onClick={() => setExpandedCaseId(isExpanded ? null : item.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 600,
                      fontSize: '12px',
                      color: 'var(--accent-cobalt)',
                      backgroundColor: 'var(--bg-surface-secondary)',
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {item.id}
                  </span>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.topic}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {caseResult && (
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-surface-soft)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      {caseResult.word_count} words • {caseResult.fact_coverage_score}% coverage heuristic
                    </span>
                  )}

                  <span
                    className={`badge ${
                      review.rating === 'accurate'
                        ? 'badge-connected'
                        : review.rating === 'partially_accurate'
                        ? 'badge-warning'
                        : 'badge-neutral'
                    }`}
                  >
                    {review.rating.replace('_', ' ')}
                  </span>

                  <button
                    type="button"
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
                  >
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div
                  style={{
                    padding: '20px 24px 24px',
                    borderTop: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-surface-soft)',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                    {/* Original Source Passage */}
                    <div
                      style={{
                        padding: '16px',
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Original Source Passage
                      </div>
                      <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                        {item.passage}
                      </p>
                    </div>

                    {/* Generated Gemini Summary */}
                    <div
                      style={{
                        padding: '16px',
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-cobalt)' }}>
                          Gemini Generated Summary
                        </div>
                        {caseResult && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {caseResult.model_used}
                          </div>
                        )}
                      </div>

                      {caseResult ? (
                        <div style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                          <MarkdownRenderer content={caseResult.summary} />
                        </div>
                      ) : (
                        <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                          Summary not yet generated for this session. Click "Run All Five Evaluations" above.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reference Facts Comparison List */}
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-light)',
                      marginBottom: '20px',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>
                      Reference Facts for Factuality Check
                    </div>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {item.reference_facts.map((fact, fIdx) => (
                        <li
                          key={fIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.5,
                          }}
                        >
                          <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '3px', flexShrink: 0 }} />
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Human Evaluator Decision Controls */}
                  <div
                    style={{
                      padding: '16px 20px',
                      backgroundColor: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
                      Human Evaluator Verdict & Notes
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleUpdateRating(item.id, 'accurate')}
                        className="btn btn-sm"
                        style={{
                          backgroundColor: review.rating === 'accurate' ? 'var(--status-success-bg)' : 'transparent',
                          borderColor: review.rating === 'accurate' ? 'var(--status-success)' : 'var(--border-light)',
                          color: review.rating === 'accurate' ? 'var(--status-success)' : 'var(--text-secondary)',
                          fontWeight: review.rating === 'accurate' ? 600 : 500,
                        }}
                      >
                        ✓ Accurate (All facts substantiated)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateRating(item.id, 'partially_accurate')}
                        className="btn btn-sm"
                        style={{
                          backgroundColor: review.rating === 'partially_accurate' ? 'var(--status-warning-bg)' : 'transparent',
                          borderColor: review.rating === 'partially_accurate' ? 'var(--status-warning)' : 'var(--border-light)',
                          color: review.rating === 'partially_accurate' ? 'var(--status-warning)' : 'var(--text-secondary)',
                          fontWeight: review.rating === 'partially_accurate' ? 600 : 500,
                        }}
                      >
                        ⚠ Partially Accurate (Minor omission / phrasing)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateRating(item.id, 'inaccurate')}
                        className="btn btn-sm"
                        style={{
                          backgroundColor: review.rating === 'inaccurate' ? 'var(--status-error-bg)' : 'transparent',
                          borderColor: review.rating === 'inaccurate' ? 'var(--status-error)' : 'var(--border-light)',
                          color: review.rating === 'inaccurate' ? 'var(--status-error)' : 'var(--text-secondary)',
                          fontWeight: review.rating === 'inaccurate' ? 600 : 500,
                        }}
                      >
                        ✕ Inaccurate (Contains unsupported claims)
                      </button>
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '12px' }}>
                        Evaluator Observations & Missing/Unsupported Fact Log
                      </label>
                      <input
                        className="form-input"
                        placeholder="Log any unverified facts, missed dates/names, or qualitative notes..."
                        value={review.notes}
                        onChange={(e) => handleUpdateNotes(item.id, e.target.value)}
                        style={{ fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
