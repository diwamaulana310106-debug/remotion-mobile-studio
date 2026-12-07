import React from 'react';
import { Composition, CalculateMetadataFunction } from 'remotion';
import { ClaudeScene } from './ClaudeScene';

type VideoProps = {
  durationInFrames: number;
};

const calculateMetadata: CalculateMetadataFunction<VideoProps> = ({ props }) => {
  return {
    durationInFrames: Number(props.durationInFrames) || 180,
    fps: 30,
    width: 1080,
    height: 1920,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MyVideo"
      component={ClaudeScene}
      durationInFrames={180}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ durationInFrames: 180 }}
      calculateMetadata={calculateMetadata}
    />
  );
};
