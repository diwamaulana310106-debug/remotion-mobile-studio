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

  // Animasi masuk badge atas (frame 0 - 25)
  const badgeProgress = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  // Animasi judul utama (mulai frame 15)
  const titleProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  // Animasi kartu rumus E = mc^2 (mulai frame 35)
  const cardProgress = spring({
    frame: frame - 35,
    fps,
    config: { damping: 12, stiffness: 110 },
  });

  // Animasi penjelasan bawah (mulai frame 60)
  const descOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const descTranslateY = interpolate(frame, [60, 80], [30, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Rotasi orbit atom SVG secara kontinu
  const orbitRotation = interpolate(frame, [0, durationInFrames], [0, 360]);

  // Progress bar bawah (0% -> 100% selama 6 detik)
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Fade out halus di 15 frame terakhir (frame 165 - 180)
  const sceneOpacity = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F172A',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        color: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '80px 64px',
        opacity: sceneOpacity,
      }}
    >
      {/* Background Blueprint Grid ringan (tanpa gambar eksternal) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.08) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Konten Utama */}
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
        {/* 1. Badge Kategori */}
        <div
          style={{
            transform: `translateY(${interpolate(badgeProgress, [0, 1], [-40, 0])}px) scale(${badgeProgress})`,
            opacity: badgeProgress,
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
            border: '2px solid #38BDF8',
            borderRadius: 999,
            padding: '14px 36px',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 3,
            color: '#38BDF8',
            textTransform: 'uppercase',