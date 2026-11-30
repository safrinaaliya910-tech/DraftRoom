import React from 'react';
import { Sliders } from 'lucide-react';

interface TemperatureControlProps {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
}

export const TemperatureControl: React.FC<TemperatureControlProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const getDescriptor = (val: number) => {
    if (val <= 0.2) return 'Strict & Deterministic';
    if (val <= 0.5) return 'Focused & Factual';
    if (val <= 0.7) return 'Balanced Editorial';
    if (val <= 0.9) return 'Varied & Expressive';
    return 'Highly Creative';
  };

  return (
    <div
      style={{
        padding: '12px 14px',
        backgroundColor: 'var(--bg-surface-soft)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-light)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sliders size={14} style={{ color: 'var(--accent-cobalt)' }} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            Temperature
          </span>
          <span
            style={{
              fontSize: '11px',
              padding: '1px 6px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--bg-surface-accent)',
              color: 'var(--accent-cobalt)',
              fontWeight: 600,
            }}
          >
            {value.toFixed(1)}
          </span>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {getDescriptor(value)}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', minWidth: '24px' }}>0.0</span>
        <input
          type="range"
          min="0.0"
          max="1.0"
          step="0.1"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          style={{
            flex: 1,
            accentColor: 'var(--accent-cobalt)',
            cursor: disabled ? 'not-allowed' : 'pointer',
            height: '4px',
          }}
        />
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', minWidth: '24px', textAlign: 'right' }}>1.0</span>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '6px',
          fontSize: '11px',
          color: 'var(--text-muted)',
        }}
      >
        <span>Predictable / Factual</span>
        <span>Creative / Varied</span>
      </div>
    </div>
  );
};
