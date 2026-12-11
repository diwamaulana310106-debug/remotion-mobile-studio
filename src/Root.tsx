import React from 'react';
import { Composition, CalculateMetadataFunction } from 'remotion';
import * as SceneModule from './ClaudeScene';

const mod = SceneModule as Record<string, any>;

const SceneComponent: React.FC<any> =
  mod.ClaudeScene ||
  mod.default ||
  Object.values(mod).find((exp) => typeof exp === 'function') ||
  (() => null);

type VideoProps = {
  durationInFrames?: number;
};

const calculateMetadata: CalculateMetadataFunction<VideoProps> = ({ props }) => {
  const cfg = mod.videoConfig || {};
  const inputFrames = Number(props?.durationInFrames);
  return {
    durationInFrames:
      Number(cfg.durationInFrames) ||
      (inputFrames && inputFrames !== 180 ? inputFrames : 0) ||
      11360,
    fps: Number(cfg.fps) || 30,
    width: Number(cfg.width) || 1920,
    height: Number(cfg.height) || 1080,
  };
};

export const RemotionRoot: React.FC = () => {
  const cfg = mod.videoConfig || {};
  return (
    <Composition
      id="MyVideo"
      component={SceneComponent}
      durationInFrames={Number(cfg.durationInFrames) || 11360}
      fps={Number(cfg.fps) || 30}
      width={Number(cfg.width) || 1920}
      height={Number(cfg.height) || 1080}
      defaultProps={{}}
      calculateMetadata={calculateMetadata}
    />
  );
};
