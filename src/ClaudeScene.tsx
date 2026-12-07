import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const ClaudeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const boardIn = spring({ frame, fps, config: { damping: 15, stiffness: 110 } });
  const einsteinIn = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 95 } });
  const titleIn = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 105 } });

  const chalkReveal = interpolate(frame, [35, 95], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chalkDash = interpolate(frame, [35, 95], [420, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const subOpacity = interpolate(frame, [90, 110], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const handWave = Math.sin(frame / 6) * (frame >= 35 && frame <= 95 ? 8 : 2);
  const headBob = Math.sin(frame / 18) * 3;
  const orbitDeg = interpolate(frame, [0, durationInFrames], [0, 240]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#12181B', fontFamily