import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Split lines and parse basic markdown structure
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let codeBlockLanguage = '';

  const renderInline = (text: string): React.ReactNode[] => {
    // Regex for bold, italic, inline code
    const parts: React.ReactNode[] = [];
    const regex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      if (match[2]) {
        // Bold
        parts.push(<strong key={match.index} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{match[2]}</strong>);
      } else if (match[3]) {
        // Italic
        parts.push(<em key={match.index} style={{ fontStyle: 'italic' }}>{match[3]}</em>);
      } else if (match[4]) {
        // Inline code
        parts.push(
          <code
            key={match.index}
            style={{
              fontFamily: 'var(--font-mono)',
              backgroundColor: '#EDEAE2',
              color: 'var(--accent-cobalt)',
              padding: '2px 5px',
              borderRadius: '4px',
              fontSize: '0.9em',
            }}
          >
            {match[4]}
          </code>
        );
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Check for code blocks
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        elements.push(
          <div
            key={`code-${idx}`}
            style={{
              margin: '12px 0',
              padding: '12px 16px',
              backgroundColor: '#20221F',
              color: '#F6F4EF',
              borderRadius: 'var(--radius-md)',
              overflowX: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              lineHeight: 1.5,
            }}
          >
            {codeBlockLanguage && (
              <div style={{ color: '#898B85', fontSize: '11px', textTransform: 'uppercase', marginBottom: '6px' }}>
                {codeBlockLanguage}
              </div>
            )}
            <pre style={{ margin: 0 }}>{codeBlockLines.join('\n')}</pre>
          </div>
        );
        inCodeBlock = false;
        codeBlockLines = [];
        codeBlockLanguage = '';
      } else {
        // Start code block
        inCodeBlock = true;
        codeBlockLanguage = trimmed.slice(3).trim();
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      return;
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1
          key={`h1-${idx}`}
          className="editorial-heading"
          style={{ fontSize: '24px', margin: '20px 0 10px', color: 'var(--text-primary)' }}
        >
          {renderInline(trimmed.substring(2))}
        </h1>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h2
          key={`h2-${idx}`}
          style={{ fontSize: '18px', margin: '16px 0 8px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '4px' }}
        >
          {renderInline(trimmed.substring(3))}
        </h2>
      );
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h3
          key={`h3-${idx}`}
          style={{ fontSize: '15px', margin: '12px 0 6px', color: 'var(--text-primary)' }}
        >
          {renderInline(trimmed.substring(4))}
        </h3>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      // Bullet list item
      elements.push(
        <li
          key={`li-${idx}`}
          style={{
            marginLeft: '20px',
            marginBottom: '4px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
          }}
        >
          {renderInline(trimmed.substring(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(trimmed)) {
      // Numbered list item
      const numMatch = trimmed.match(/^(\d+\.)\s(.*)/);
      if (numMatch) {
        elements.push(
          <div
            key={`num-${idx}`}
            style={{
              display: 'flex',
              gap: '8px',
              marginLeft: '4px',
              marginBottom: '6px',
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--accent-cobalt)', minWidth: '20px' }}>
              {numMatch[1]}
            </span>
            <div>{renderInline(numMatch[2])}</div>
          </div>
        );
      }
    } else if (trimmed === '') {
      elements.push(<div key={`space-${idx}`} style={{ height: '8px' }} />);
    } else {
      // Paragraph
      elements.push(
        <p
          key={`p-${idx}`}
          style={{
            marginBottom: '10px',
            lineHeight: 1.65,
            color: 'var(--text-primary)',
            fontSize: '14px',
          }}
        >
          {renderInline(trimmed)}
        </p>
      );
    }
  });

  return (
    <div className={`markdown-body ${className}`} style={{ wordBreak: 'break-word' }}>
      {elements}
    </div>
  );
};
