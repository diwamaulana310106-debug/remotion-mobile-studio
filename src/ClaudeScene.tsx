import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from 'remotion';

type SubtitleItem = {
  start: number;
  end: number;
  text: string;
};

const SUBTITLES: SubtitleItem[] = [
  {
    start: 1.1,
    end: 7.4,
    text: 'Bayangkan, kamu bersembunyi di tengah hutan belantara Pulau Lubang, Filipina, selama hampir 3 dekade.',
  },
  {
    start: 8.1,
    end: 11.6,
    text: 'Setiap gemerisik daun di telingamu adalah tanda bahaya,',
  },
  {
    start: 11.9,
    end: 16.6,
    text: 'dan setiap langkahmu harus tanpa suara agar tidak terdeteksi musuh.',
  },
  {
    start: 17.5,
    end: 20.3,
    text: 'Tahun 1945 sudah lama berlalu.',
  },
  {
    start: 20.8,
    end: 25.8,
    text: 'Perang Dunia Kedua sebenarnya telah usai, dan dunia di luar sana sudah hidup dalam damai.',
  },
  {
    start: 25.9,
    end: 32.3,
    text: 'Namun bagimu, selebaran pengumuman menyerah yang jatuh dari langit hanyalah tipu muslihat musuh.',
  },
  {
    start: 33.1,
    end: 39.6,
    text: 'Kamu terus merawat senapan Arisakamu, memperbaiki seragammu yang mulai lapuk,',
  },
  {
    start: 39.6,
    end: 42.5,
    text: 'dan bertahan hidup dari buah-buahan hutan serta hasil jarahan di desa sekitar.',
  },
  {
    start: 43.2,
    end: 50.9,
    text: 'Tahun berganti tahun, rekan-rekanmu satu per satu gugur atau menyerah, hingga akhirnya kamu bertahan sendirian di dalam hutan.',
  },
  {
    start: 51.7,
    end: 57.9,
    text: 'Kamu menolak percaya bahwa perang telah berakhir, sampai komandanmu sendiri datang memberi perintah langsung.',
  },
  {
    start: 58.4,
    end: 66.4,
    text: 'Hingga pada Maret 1974, mantan komandanmu benar-benar datang membacakan Perintah Gencatan Senjata secara resmi.',
  },
  {
    start: 67.0,
    end: 69.8,
    text: 'Barulah saat itu kamu meletakkan senjatamu.',
  },
  {
    start: 69.9,
    end: 74.8,
    text: 'Setelah 29 tahun bertempur dalam perang yang sudah lama selesai,',
  },
  {
    start: 74.9,
    end: 81.5,
    text: 'kamu adalah Hiroo Onoda, prajurit intelijen Kekaisaran Jepang terakhir yang paling setia pada perintah.',
  },
];

const clamp = (val: number, min: number, max: number) =>
  Math.min(Math.max(val, min), max);

const sceneAlpha = (
  time: number,
  start: number,
  end: number,
  fade: number = 0.65
): number => {
  if (time < start - fade || time > end + fade) return 0;
  const fadeIn =
    start === 0
      ? 1
      : interpolate(time, [start - fade, start + fade * 0.4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const fadeOut = interpolate(time, [end - fade * 0.4, end + fade], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return fadeIn * fadeOut;
};

/* ============================================================================
   KOMPONEN REUSABLE: GAYA ANGULAR FACETED CEL-SHADING (REFERENSI VIDEO_1.MP4)
   ============================================================================ */

const JungleBackdrop: React.FC<{
  time: number;
  warmth?: number;
  swaySpeed?: number;
}> = ({ time, warmth = 0.25, swaySpeed = 1 }) => {
  const sway1 = Math.sin(time * 1.4 * swaySpeed) * 14;
  const sway2 = Math.cos(time * 1.1 * swaySpeed) * 18;
  const lightPulse = 0.85 + Math.sin(time * 0.9) * 0.15;

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="bgJungleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#09130c" />
          <stop offset="45%" stopColor="#132618" />
          <stop offset="100%" stopColor="#070e09" />
        </linearGradient>
        <linearGradient id="godRayGrad" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop
            offset="0%"
            stopColor="#e5c158"
            stopOpacity={0.32 * warmth * lightPulse}
          />
          <stop
            offset="55%"
            stopColor="#7a9442"
            stopOpacity={0.12 * warmth * lightPulse}
          />
          <stop offset="100%" stopColor="#0d1a10" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#bgJungleGrad)" />

      {/* Batang pohon belantara berlapis perspektif */}
      <polygon points="70,0 165,0 190,1920 45,1920" fill="#0d1b11" />
      <polygon points="145,0 165,0 190,1920 168,1920" fill="#233b22" opacity="0.6" />

      <polygon points="880,0 1010,0 1045,1920 855,1920" fill="#0c1910" />
      <polygon points="880,0 905,0 882,1920 855,1920" fill="#3a522b" opacity="0.55" />

      <polygon points="460,0 535,0 555,1920 445,1920" fill="#0f2014" opacity="0.7" />
      <polygon points="690,0 740,0 755,1920 680,1920" fill="#102215" opacity="0.65" />

      {/* Sorotan cahaya diagonal menembus kanopi */}
      <polygon points="180,0 540,0 980,1920 420,1920" fill="url(#godRayGrad)" />
      <polygon points="560,0 820,0 1080,1450 760,1450" fill="url(#godRayGrad)" />

      {/* Siluet dedaunan pakis tajam & angular di latar */}
      <g transform={`translate(${sway1}, 0)`} opacity="0.75">
        <polygon points="-40,260 280,180 190,260 320,310 120,340 -40,390" fill="#162b1b" />
        <polygon points="1120,340 780,260 890,340 740,400 940,430 1120,470" fill="#182f1d" />
      </g>
      <g transform={`translate(${sway2}, 0)`} opacity="0.85">
        <polygon points="-50,1420 260,1320 180,1430 330,1490 110,1540 -50,1620" fill="#0a150d" />
        <polygon points="1130,1360 800,1270 910,1370 760,1440 970,1490 1130,1560" fill="#0a150d" />
      </g>
    </svg>
  );
};

/* ============================================================================
   SENAPAN ARISAKA TYPE 99 (REFERENSI 1000121234.JPG)
   ============================================================================ */
const ArisakaRifleSVG: React.FC<{
  x?: number;
  y?: number;
  rotation?: number;
  scale?: number;
  glintProgress?: number;
}> = ({ x = 540, y = 960, rotation = -38, scale = 1, glintProgress = 0 }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Popor kayu panjang (walnut stock) */}
      <polygon
        points="-520,28 -360,14 -240,12 180,8 180,22 -230,30 -355,44 -525,68"
        fill="#5c361d"
      />
      {/* Faset bayangan & highlight kayu */}
      <polygon
        points="-520,28 -360,14 -240,12 180,8 180,14 -240,18 -360,22 -520,38"
        fill="#8a5532"
      />
      <polygon
        points="-525,68 -355,44 -230,30 180,22 180,17 -230,24 -355,36 -522,55"
        fill="#3a2010"
      />

      {/* Laras logam baja panjang */}
      <rect x="-120" y="1" width="640" height="8" fill="#8b969e" />
      <rect x="-120" y="1" width="640" height="3" fill="#cfd8de" />
      <rect x="-120" y="7" width="640" height="3" fill="#465057" />

      {/* Cincin kuningan (brass barrel bands) sesuai referensi */}
      <rect x="-40" y="0" width="16" height="17" fill="#c9a23f" />
      <rect x="172" y="0" width="22" height="22" fill="#d4af4a" />
      <rect x="360" y="0" width="14" height="12" fill="#c9a23f" />
      <rect x="495" y="-2" width="18" height="14" fill="#d4af4a" />

      {/* Mekanisme kokang & pelatuk (bolt & trigger guard) */}
      <polygon points="-165,2 -110,2 -105,14 -170,14" fill="#a8b3ba" />
      <circle cx="-132" cy="-6" r="6" fill="#cfd8de" />
      <path
        d="M -215 26 Q -195 52 -168 26"
        fill="none"
        stroke="#c9a23f"
        strokeWidth="4"
      />
      <line x1="-194" y1="26" x2="-190" y2="38" stroke="#cfd8de" strokeWidth="3" />

      {/* Kilau cahaya saat senapan dirawat */}
      {glintProgress > 0 && (
        <polygon
          points={`${-100 + glintProgress * 580},-12 ${-60 + glintProgress * 580},-12 ${-80 + glintProgress * 580},26 ${-120 + glintProgress * 580},26`}
          fill="#fff5cc"
          opacity="0.65"
        />
      )}
    </g>
  );
};

/* ============================================================================
   KARAKTER HIROO ONODA — ANGULAR FACETED STYLE (1000121031 & 1000121175)
   ============================================================================ */
const OnodaCharacterSVG: React.FC<{
  time: number;
  x?: number;
  y?: number