'use client';

import React from 'react';

const boxStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '60px 20px',
  color: 'rgba(245, 238, 234, 0.75)',
};

/** Shown when the backend did not answer, so an outage never looks like empty content. */
export default function LoadErrorNotice({ label, onRetry }: { label: string; onRetry: () => void }) {
  return (
    <div role="alert" style={boxStyle}>
      <p style={{ fontSize: '1.05rem', marginBottom: '16px' }}>
        Could not load {label} right now.
      </p>
      <button
        type="button"
        onClick={onRetry}
        style={{
          padding: '10px 22px',
          borderRadius: '999px',
          background: 'rgba(230, 57, 70, 0.15)',
          border: '1px solid rgba(230, 57, 70, 0.5)',
          color: '#f5eeea',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Try again
      </button>
    </div>
  );
}

export function LoadingNotice({ label }: { label: string }) {
  return (
    <div role="status" style={boxStyle}>
      Loading {label}...
    </div>
  );
}
