import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';

export const ClaudeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 12 },
  });

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0f172a',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: 'center',
          padding: 40,
        }}
      >
        <h1 style={{ color: '#38bdf8', fontSize: 80, margin: 0 }}>
          BERHASIL!
        </h1>
        <p style={{ color: '#f8fafc', fontSize: 42, marginTop: 20 }}>
          Remotion Mobile Studio Siap Digunakan
        </p>
      </div>
    </AbsoluteFill>
  );
};