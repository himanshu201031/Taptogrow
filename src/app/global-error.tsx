'use client';

import { useEffect } from 'react';

// Last resort: this replaces the root layout, so it must ship its own <html> and <body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Root error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          padding: '24px',
          background: '#000000',
          color: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: 0, color: '#68EF3F', fontFamily: 'monospace', fontSize: '14px' }}>
          FolioQR
        </p>
        <h1 style={{ margin: 0, fontSize: '22px' }}>The app could not start</h1>
        <p style={{ margin: 0, maxWidth: '24rem', color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
          Reload the page. If the problem continues, try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: '8px',
            height: '44px',
            padding: '0 20px',
            border: 0,
            borderRadius: '12px',
            background: '#68EF3F',
            color: '#0B0B0C',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Reload
        </button>
      </body>
    </html>
  );
}
