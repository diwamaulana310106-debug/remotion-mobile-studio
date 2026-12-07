import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const ClaudeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const badge = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const title = spring({ frame: frame - 15, fps, config: { damping: 14, stiffness: 100 } });
  const card = spring({ frame: frame - 35, fps, config: { damping: 12, stiffness: 110 } });

  const descOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const orbitDeg = interpolate(frame, [0, durationInFrames], [0, 360]);
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '80px 64px',
        opacity: fadeOut,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.08) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 44,
        }}
      >
        <div
          style={{
            transform: `translateY(${interpolate(badge, [0, 1], [-40, 0])}px) scale(${badge})`,
            opacity: badge,
            backgroundColor: 'rgba(56,189,248,0.15)',
            border: '2px solid #38BDF8',
            borderRadius: 999,
            padding: '14px 36px',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 3,
            color: '#38BDF8',
          }}
        >
          TES REMOTION • 30 FPS
        </div>

        <div style={{ transform: `scale(${title}) rotate(${orbitDeg}deg)`, opacity: title }}>
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
            <circle cx="80" cy="80" r="14" fill="#FACC15" />
            <ellipse cx="80" cy="80" rx="68" ry="26" stroke="#38BDF8" strokeWidth="4" transform="rotate(30 80 80)" />
            <ellipse cx="80" cy="80" rx="68" ry="26" stroke="#38BDF8" strokeWidth="4" transform="rotate(-30 80 80)" />
            <ellipse cx="80" cy="80" rx="68" ry="26" stroke="#F1F5F9" strokeWidth="3" strokeOpacity="0.6" transform="rotate(90 80 80)" />
          </svg>
        </div>

        <div
          style={{
            transform: `translateY(${interpolate(title, [0, 1], [40, 0])}px)`,
            opacity: title,
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.15,
          }}
        >
          Kenapa Massa Bisa Jadi <span style={{ color: '#FACC15' }}>Energi Raksasa?</span>
        </div>

        <div
          style={{
            transform: `scale(${card})`,
            opacity: card,
            backgroundColor: '#1E293B',
            border: '3px solid #FACC15',
            borderRadius: 28,
            padding: '44px 64px',
            width: '100%',
            maxWidth: 760,
          }}
        >
          <div style={{ fontFamily: 'monospace', fontSize: 96, fontWeight: 800, color: '#FACC15' }}>
            E = mc²
          </div>
          <div style={{ marginTop: 16, fontSize: 30, color: '#94A3B8', fontWeight: 600 }}>
            1 gram materi ≈ energi 21.500 ton TNT
          </div>
        </div>

        <div style={{ opacity: descOpacity, fontSize: 34, lineHeight: 1.5, color: '#CBD5E1', maxWidth: 820 }}>
          Karena kecepatan cahaya (<strong style={{ color: '#38BDF8' }}>c</strong>) dikuadratkan,
          sedikit saja massa menyimpan energi luar biasa.
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 72,
          left: 80,
          right: 80,
          height: 10,
          backgroundColor: 'rgba(241,245,249,0.15)',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${progressPct}%`, height: '100%', backgroundColor: '#38BDF8', borderRadius: 999 }} />
      </div>
    </AbsoluteFill>
  );
};