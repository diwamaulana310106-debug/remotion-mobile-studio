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

  // Animasi masuk elemen utama
  const boardIn = spring({ frame, fps, config: { damping: 15, stiffness: 110 } });
  const einsteinIn = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 95 } });
  const titleIn = spring({ frame: frame - 20, fps, config: { damping: 14, stiffness: 105 } });

  // Animasi menulis kapur E = mc² (frame 35 - 95)
  const chalkReveal = interpolate(frame, [35, 95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chalkDashOffset = interpolate(frame, [35, 95], [420, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gerakan halus tangan kapur & kepala Einstein
  const handWave = Math.sin(frame / 6) * (frame >= 35 && frame <= 95 ? 8 : 2);
  const headBob = Math.sin(frame / 18) * 3;
  const orbitDeg = interpolate(frame, [0, durationInFrames], [0, 240]);

  // Subjudul bawah (muncul frame 90)
  const subOpacity = interpolate(frame, [90, 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Fade out halus di akhir
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#12181B',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#F1F5F9',
        opacity: fadeOut,
      }}
    >
      {/* Tekstur Papan Tulis & Bingkai Kayu Halus */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.06) 0%, transparent 55%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 72px 72px, 72px 72px',
          border: '18px solid #3E2723',
          boxSizing: 'border-box',
        }}
      />

      {/* Judul Atas */}
      <div
        style={{
          position: 'absolute',
          top: 95,
          left: 64,
          right: 64,
          opacity: titleIn,
          transform: `translateY(${interpolate(titleIn, [0, 1], [-30, 0])}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '10px 26px',
            borderRadius: 999,
            border: '2px solid #38BDF8',
            backgroundColor: 'rgba(56,189,248,0.12)',
            color: '#38BDF8',
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 2,
            marginBottom: 20,
          }}
        >
          FISIKA KLASIK • ALBERT EINSTEIN
        </div>
        <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.15 }}>
          Satu Rumus yang Mengubah{' '}
          <span style={{ color: '#FACC15' }}>Dunia Modern</span>
        </div>
      </div>

      {/* Ilustrasi Kapur di Papan Tulis (Kiri & Tengah Atas) */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, opacity: boardIn }}
      >
        {/* Orbit Atom Kapur */}
        <g transform={`translate(270, 610) rotate(${orbitDeg})`}>
          <circle cx="0" cy="0" r="12" fill="#FACC15" />
          <ellipse cx="0" cy="0" rx="115" ry="42" fill="none" stroke="#38BDF8" strokeWidth="4" strokeDasharray="8 6" transform="rotate(28)" />
          <ellipse cx="0" cy="0" rx="115" ry="42" fill="none" stroke="#38BDF8" strokeWidth="4" strokeDasharray="8 6" transform="rotate(-28)" />
          <ellipse cx="0" cy="0" rx="115" ry="42" fill="none" stroke="#E2E8F0" strokeWidth="3" strokeOpacity="0.65" transform="rotate(90)" />
        </g>

        {/* Kurva Gelombang Kapur */}
        <path
          d="M 100 840 Q 170 760, 240 840 T 380 840 T 520 840"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="420"
          strokeDashoffset={chalkDashOffset}
        />

        {/* Rumus Utama E = mc² */}
        <g opacity={chalkReveal}>
          <text
            x="95"
            y="1020"
            fill="#FACC15"
            fontSize="118"
            fontWeight="800"
            fontFamily="monospace"
            letterSpacing="4"
          >
            E = mc²
          </text>
          <path
            d="M 95 1048 L 520 1048"
            stroke="#F1F5F9"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="430"
            strokeDashoffset={chalkDashOffset}
          />
        </g>

        {/* Karakter Vektor Albert Einstein (Kanan Bawah, sesuai komposisi foto) */}
        <g
          transform={`translate(0, ${interpolate(einsteinIn, [0, 1], [180, 0])})`}
          opacity={einsteinIn}
        >
          {/* Badan & Sweater Abu-abu */}
          <path
            d="M 600 1920 L 635 1390 Q 655 1295 775 1285 L 950 1285 Q 1055 1300 1080 1420 L 1080 1920 Z"
            fill="#4B5563"
          />
          {/* Kerah Kemeja Biru Muda */}
          <path d="M 745 1285 L 820 1355 L 895 1285 Z" fill="#CBD5E1" />
          {/* Lengan Kiri Memegang Kapur */}
          <path
            d="M 665 1440 Q 560 1320 515 1170 L 575 1145 Q 635 1275 725 1370 Z"
            fill="#374151"
          />
          {/* Tangan & Kapur Putih */}
          <g transform={`translate(0, ${handWave})`}>
            <circle cx="535" cy="1145" r="30" fill="#F1C2A0" />
            <rect
              x="472"
              y="1115"
              width="58"
              height="14"
              rx="5"
              fill="#FFFFFF"
              transform="rotate(-25 500 1122)"
            />
          </g>

          {/* Kepala & Rambut Ikonik Einstein */}
          <g transform={`translate(0, ${headBob})`}>
            {/* Rambut Putih Mengembang */}
            <path
              d="M 685 1150 Q 630 1080 670 1005 Q 650 925 735 900 Q 795 855 885 885 Q 970 890 990 975 Q 1030 1055 970 1135 Q 925 1170 890 1140 Z"
              fill="#E5E7EB"
            />
            {/* Wajah */}
            <ellipse cx="835" cy="1095" rx="108" ry="126" fill="#F1C2A0" />
            {/* Alis & Mata */}
            <path d="M 755 1045 Q 785 1030 810 1046" stroke="#E5E7EB" strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M 855 1046 Q 885 1030 912 1045" stroke="#E5E7EB" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="786" cy="1068" r="8" fill="#1E293B" />
            <circle cx="882" cy="1068" r="8" fill="#1E293B" />
            {/* Hidung & Kumis Putih Lebat */}
            <path d="M 832 1068 Q 846 1110 828 1124" stroke="#D99B78" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path
              d="M 762 1154 Q 835 1118 908 1154 Q 892 1184 835 1172 Q 778 1184 762 1154 Z"
              fill="#F8FAFC"
            />
            {/* Senyum Tipis */}
            <path d="M 804 1188 Q 835 1202 866 1188" stroke="#9A5B44" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
        </g>
      </svg>

      {/* Keterangan Bawah Kiri */}
      <div
        style={{
          position: 'absolute',
          bottom: 130,
          left: 64,
          width: 490,
          opacity: subOpacity,
          fontSize: 32,
          lineHeight: 1.45,
          color: '#CBD5E1',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          padding: '24px 28px',
          borderRadius: 20,
          borderLeft: '6px solid #FACC15',
        }}
      >
        Energi (<strong style={{ color: '#FACC15' }}>E</strong>) setara dengan
        massa (<strong style={{ color: '#38BDF8' }}>m</strong>) dikali kuadrat
        kecepatan cahaya.
      </div>
    </AbsoluteFill>
  );
};