import React from 'react';
import { CheckCircle2, FileText, BookOpen } from 'lucide-react';
import type { ConfigStatus } from '../types';

interface AboutPageProps {
  status: ConfigStatus | null;
}

export const AboutPage: React.FC<AboutPageProps> = ({ status }) => {
  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Title */}
      <div style={{ marginBottom: '32px' }}>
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
            Internship Project Overview
          </span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Skill Nexis Curriculum
          </span>
        </div>
        <h1 className="editorial-heading" style={{ fontSize: '34px', color: 'var(--text-primary)' }}>
          About Draftroom AI Studio
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>
          A cohesive, full-stack editorial workspace unifying text summarization benchmarks, factual accuracy verification,
          and multimodal text generation powered by Google Gemini.
        </p>
      </div>

      {/* Grid: Requirement Mapping */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        {/* Requirement A Card */}
        <div className="editorial-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-cobalt)',
              }}
            >
              <FileText size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Requirement A — Week 1 PDF
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>AI Text Summarizer</div>
            </div>
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Text Input Handling:</strong> Large document input, character counters, file upload (.txt, .md), direct clipboard paste.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Summary Length Controls:</strong> Short (~50w), Medium (~100w), and Detailed (~200w) target adjustments.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Input Boundary Validation:</strong> Strict validation rejecting empty inputs and preventing oversized inputs beyond 20,000 characters.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>5 Evaluation Scenarios:</strong> College Python workshop, cleanliness drive, renewable energy expo, online education, and product launch.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Jupyter Notebook:</strong> Fully documented, working notebook with real Gemini API calls, markdown explanations, and results table.</span>
            </li>
          </ul>
        </div>

        {/* Requirement B Card */}
        <div className="editorial-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-cobalt)',
              }}
            >
              <BookOpen size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Requirement B — Skill Nexis Website
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>AI Writing Assistant</div>
            </div>
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Blog Article Writer:</strong> Topic, audience, keywords, tone, length, markdown headings, and structured editorial sections.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Executive Email Drafter:</strong> Purpose, recipient, core points, tone, subject line, greeting, body, and sign-off.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Code Logic Explainer:</strong> Multi-language breakdown (Python, JS, TS, Java, C, etc.), beginner to advanced levels, strictly non-executable.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Social Media Post Generator:</strong> Platform-adapted copy for LinkedIn, Instagram, X, and Facebook with hashtag controls.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
              <span><strong>Dynamic Temperature Slider:</strong> 0.0 to 1.0 control passed directly into the Gemini generation configuration.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Tech Stack & Architecture Details */}
      <div className="editorial-card" style={{ padding: '28px', marginBottom: '28px' }}>
        <h3 className="editorial-heading" style={{ fontSize: '20px', marginBottom: '16px', color: 'var(--text-primary)' }}>
          Technical Stack & Security Architecture
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Python Backend
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              FastAPI, Pydantic v2 schemas, python-dotenv, Uvicorn, and Pytest with 100% route and validation test coverage.
            </p>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Gemini Integration
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Official Google GenAI SDK (<code>google-genai</code>) using model <strong>{status?.model || 'gemini-2.5-flash'}</strong> with temperature & token constraints.
            </p>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Modern Frontend
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              React 19, TypeScript, Vite, Lucide icons, responsive editorial design system with zero bloated UI frameworks.
            </p>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Security & Privacy
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Zero API key exposure to browser. <code>.env</code> ignored by git. Local storage used solely for non-sensitive drafts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
