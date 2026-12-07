import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from 'remotion';

const SUBTITLES = [
  { start: 1.1, end: 7.4, text: 'Bayangkan, kamu bersembunyi di tengah hutan belantara Pulau Lubang, Filipina, selama hampir 3 dekade.' },
  { start: 8.1, end: 11.6, text: 'Setiap gemerisik daun di telingamu adalah tanda bahaya,' },
  { start: 11.9, end: 16.6, text: 'dan setiap langkahmu harus tanpa suara agar tidak terdeteksi musuh.' },
  { start: 17.5, end: 20.3, text: 'Tahun 1945 sudah lama berlalu.' },
  { start: 20.8, end: 25.8, text: 'Perang Dunia Kedua sebenarnya telah usai, dan dunia di luar sana sudah hidup dalam damai.' },
  { start: 25.9, end: 32.3, text: 'Namun bagimu, selebaran pengumuman menyerah yang jatuh dari langit hanyalah tipu muslihat musuh.' },
  { start: 33.1, end: 39.6, text: 'Kamu terus merawat senapan Arisakamu, memperbaiki seragammu yang mulai lapuk,' },
  { start: 39.6, end: 42.5, text: 'dan bertahan hidup dari buah-buahan hutan serta hasil jarahan di desa sekitar.' },
  { start: 43.2, end: 50.9, text: 'Tahun berganti tahun, rekan-rekanmu satu per satu gugur atau menyerah, hingga akhirnya kamu bertahan sendirian di dalam hutan.' },
  { start: 51.7, end: 57.9, text: 'Kamu menolak percaya bahwa perang telah berakhir, sampai komandanmu sendiri datang memberi perintah langsung.' },
  { start: 58.4, end: 66.4, text: 'Hingga pada Maret 1974, mantan komandanmu benar-benar datang membacakan Perintah Gencatan Senjata secara resmi.' },
  { start: 67.0, end: 69.8, text: 'Barulah saat itu kamu meletakkan senjatamu.' },
  { start: 69.9, end: 74.8, text: 'Setelah 29 tahun bertempur dalam perang yang sudah lama selesai,' },
  { start: 74.9, end: 81.5, text: 'kamu adalah Hiroo Onoda, prajurit intelijen Kekaisaran Jepang terakhir yang paling setia pada perintah.' },
];

const fadeScene = (t: number, s: number, e: number, f = 0.6) => {
  if (t < s - f || t > e + f) return 0;
  const i = s === 0 ? 1 : interpolate(t, [s - f, s + f * 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o = interpolate(t, [e - f * 0.4, e + f], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return i * o;
};

const JungleBg: React.FC<{ t: number; warm?: number }> = ({ t, warm = 0.35 }) => {
  const sway = Math.sin(t * 1.4) * 15;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="bgJ" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#08120b" />
          <stop offset="50%" stopColor="#142919" />
          <stop offset="100%" stopColor="#060d08" />
        </linearGradient>
        <linearGradient id="rayJ" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#e5c158" stopOpacity={0.35 * warm} />
          <stop offset="100%" stopColor="#0c1a10" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#bgJ)" />
      <polygon points="60,0 165,0 185,1920 40,1920" fill="#0c1910" />
      <polygon points="890,0 1020,0 1050,1920 865,1920" fill="#0b170e" />
      <polygon points="480,0 545,0 560,1920 465,1920" fill="#0f2014" opacity="0.7" />
      <polygon points="180,0 560,0 990,1920 420,1920" fill="url(#rayJ)" />
      <g transform={`translate(${sway}, 0)`} opacity="0.8">
        <polygon points="-40,260 280,180 190,260 320,310 120,340 -40,390" fill="#172e1c" />
        <polygon points="1120,340 780,260 890,340 740,400 940,430 1120,470" fill="#19331f" />
        <polygon points="-50,1420 260,1320 180,1430 330,1490 110,1540 -50,1620" fill="#09130c" />
        <polygon points="1130,1360 800,1270 910,1370 760,1440 970,1490 1130,1560" fill="#09130c" />
      </g>
    </svg>
  );
};

const RifleSVG: React.FC<{ x: number; y: number; rot?: number; scale?: number; glint?: number }> = ({
  x, y, rot = -38, scale = 1, glint = 0,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
    <polygon points="-520,28 -360,14 -240,12 180,8 180,22 -230,30 -355,44 -525,68" fill="#5c361d" />
    <polygon points="-520,28 -360,14 -240,12 180,8 180,14 -240,18 -360,22 -520,38" fill="#8a5532" />
    <rect x="-120" y="1" width="640" height="9" fill="#8b969e" />
    <rect x="-120" y="1" width="640" height="3" fill="#dce4e8" />
    <rect x="-40" y="0" width="16" height="17" fill="#c9a23f" />
    <rect x="172" y="0" width="22" height="22" fill="#d4af4a" />
    <rect x="360" y="0" width="14" height="12" fill="#c9a23f" />
    <rect x="495" y="-2" width="18" height="14" fill="#d4af4a" />
    <polygon points="-165,2 -110,2 -105,14 -170,14" fill="#a8b3ba" />
    <path d="M -215 26 Q -195 52 -168 26" fill="none" stroke="#c9a23f" strokeWidth="4" />
    {glint > 0 && (
      <polygon
        points={`${-100 + glint * 580},-12 ${-60 + glint * 580},-12 ${-80 + glint * 580},26 ${-120 + glint * 580},26`}
        fill="#fff5cc"
        opacity="0.7"
      />
    )}
  </g>
);

const OnodaSVG: React.FC<{
  t: number; x: number; y: number; scale?: number;
  weathered?: boolean; saluting?: boolean; rifle?: boolean; headTurn?: number;
}> = ({ t, x, y, scale = 1, weathered = false, saluting = false, rifle = false, headTurn = 0 }) => {
  const breathe = Math.sin(t * 2.1) * 4;
  const uBase = weathered ? '#4c5235' : '#65693c';
  const uDark = weathered ? '#262b1a' : '#383d21';
  const uLite = weathered ? '#7b8054' : '#969959';
  const sDark = weathered ? '#6e5636' : '#8a6b43';
  const sMid = weathered ? '#a88456' : '#c49b66';
  const sLite = weathered ? '#d6b472' : '#e8c67d';

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
      {/* Kaki & Bot Tinggi Hitam */}
      <polygon points="-76,160 -16,160 -24,390 -68,390" fill={uBase} />
      <polygon points="16,160 76,160 68,390 24,390" fill={uBase} />
      <polygon points="-72,385 -20,385 -16,650 -86,668 -94,648 -72,590" fill="#121614" />
      <polygon points="20,385 72,385 72,590 94,648 86,668 16,650" fill="#121614" />
      <polygon points="55,385 72,385 72,590 92,648 75,652" fill="#36403a" />

      {/* Seragam Angular IJA */}
      <polygon points="-132,-250 132,-250 105,-30 118,175 -118,175 -105,-30" fill={uBase} />
      <polygon points="-132,-250 -35,-250 -48,-30 -60,175 -118,175 -105,-30" fill={uDark} />
      <polygon points="65,-250 132,-250 105,-30 118,175 82,175 76,-30" fill={uLite} opacity="0.65" />

      {/* Kerah Merah & Pita Dada */}
      <polygon points="-46,-265 46,-265 56,-228 -56,-228" fill={uDark} />
      <polygon points="-48,-260 -12,-254 -14,-232 -52,-236" fill="#9e241b" />
      <polygon points="12,-254 48,-260 52,-236 14,-232" fill="#c43025" />
      <rect x="30" y="-198" width="58" height="11" fill="#b83227" />
      <rect x="46" y="-198" width="14" height="11" fill="#e6d8a8" />

      {/* Sabuk Silang & Kantong Amunisi */}
      <polygon points="-98,-254 -72,-254 96,-35 72,-35" fill="#4f2915" />
      <polygon points="72,-254 98,-254 -72,-35 -96,-35" fill="#69381e" />
      <rect x="-108" y="-44" width="216" height="26" fill="#472311" />
      <rect x="-18" y="-46" width="36" height="30" fill="#bfa14a" />
      <rect x="-96" y="-52" width="48" height="42" rx="4" fill="#5e3119" />
      <rect x="48" y="-52" width="48" height="42" rx="4" fill="#703b1f" />

      {/* Lengan Kiri + Ban Lengan Bendera Jepang */}
      <polygon points="118,-245 162,-230 176,-15 126,-15" fill={uBase} />
      <polygon points="122,-155 168,-150 171,-102 124,-106" fill={weathered ? '#b8b39c' : '#ecebe4'} />
      <circle cx="152" cy="-128" r="15" fill="#b8231b" />
      <polygon points="130,-15 172,-15 168,52 136,52" fill={saluting && !weathered ? '#ecebe4' : sMid} />

      {/* Lengan Kanan (Hormat / Siaga) */}
      {saluting ? (
        <g>
          <polygon points="-122,-245 -225,-175 -202,-132 -108,-195" fill={uDark} />
          <polygon points="-225,-175 -115,-345 -92,-328 -188,-148" fill={uBase} />
          <polygon points="-115,-345 -72,-356 -68,-336 -96,-324" fill={weathered ? sLite : '#f2f0e6'} />
        </g>
      ) : (
        <g>
          <polygon points="-162,-230 -118,-245 -126,-15 -176,-15" fill={uDark} />
          <polygon points="-172,-15 -130,-15 -136,52 -168,52" fill={sDark} />
        </g>
      )}

      {/* Kepala Faset Cel-Shaded */}
      <g transform={`translate(${headTurn * 8}, 0)`}>
        <polygon points="-32,-295 32,-295 38,-252 -38,-252" fill={sDark} />
        <polygon points="-56,-395 56,-395 62,-335 42,-292 0,-276 -42,-292 -62,-335" fill={sMid} />
        <polygon points="-56,-395 0,-395 -4,-276 -42,-292 -62,-335" fill={sDark} />
        <polygon points="12,-395 56,-395 62,-335 42,-292 14,-282 24,-335" fill={sLite} />
        {weathered && (
          <polygon points="-44,-325 -18,-312 18,-312 44,-325 36,-292 0,-276 -36,-292" fill="#1f241c" opacity="0.72" />
        )}
        <polygon points="-46,-368 -10,-360 -12,-350 -48,-356" fill="#0d120e" />
        <polygon points="10,-360 46,-368 48,-356 12,-350" fill="#0d120e" />
        <polygon points="-42,-350 -16,-348 -18,-340 -40,-341" fill="#e8ebd8" />
        <circle cx="-28" cy="-345" r="4.5" fill="#0c120d" />
        <polygon points="16,-348 42,-350 40,-341 18,-340" fill="#f2f4e4" />
        <circle cx="27" cy="-345" r="4.5" fill="#0c120d" />
        <polygon points="0,-358 10,-324 -4,-320" fill={sLite} />
        <polygon points="-20,-306 20,-306 14,-299 -14,-299" fill="#3b2a19" />
        {/* Topi Lapangan + Bintang Kuning */}
        <polygon points="-64,-392 64,-392 54,-446 -54,-446" fill={uBase} />
        <polygon points="-64,-392 0,-392 -4,-446 -54,-446" fill={uDark} />
        <polygon points="-68,-394 68,-394 58,-376 -58,-376" fill="#291a0e" />
        <polygon points="0,-432 5,-419 19,-419 8,-411 12,-398 0,-406 -12,-398 -8,-411 -19,-419 -5,-419" fill="#e3bd4b" />
      </g>

      {rifle && <RifleSVG x={10} y={-90} rot={-62} scale={0.92} />}
    </g>
  );
};

export const ClaudeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const s1 = fadeScene(t, 0, 8.0, 0.7);
  const s2 = fadeScene(t, 8.0, 17.2, 0.65);
  const s3 = fadeScene(t, 17.2, 25.8, 0.65);
  const s4 = fadeScene(t, 25.8, 33.0, 0.6);
  const s5 = fadeScene(t, 33.0, 43.0, 0.65);
  const s6 = fadeScene(t, 43.0, 51.5, 0.65);
  const s7 = fadeScene(t, 51.5, 58.3, 0.55);
  const s8 = fadeScene(t, 58.3, 67.0, 0.6);
  const s9 = fadeScene(t, 67.0, 82.5, 0.7);

  const sub = SUBTITLES.find((item) => t >= item.start && t <= item.end);
  const subFade = sub
    ? interpolate(t, [sub.start, sub.start + 0.18, sub.end - 0.18, sub.end], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#070f0a', overflow: 'hidden' }}>
      {/* SCENE 1: PETA FILIPINA -> PULAU LUBANG */}
      {s1 > 0 && (
        <AbsoluteFill style={{ opacity: s1, backgroundColor: '#08151c' }}>
          <svg
            viewBox="0 0 1080 1920"
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${interpolate(t, [0.5, 7.8], [1, 2.2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })})`,
              transformOrigin: '45% 44%',
            }}
          >
            <rect width="1080" height="1920" fill="#0b202b" />
            {/* Luzon, Mindoro, Palawan, Visayas, Mindanao */}
            <polygon points="470,280 575,270 610,430 585,620 650,740 735,790 695,840 570,795 510,820 475,710 445,560" fill="#4a6e42" stroke="#8fb872" strokeWidth="3" />
            <polygon points="485,875 565,895 595,995 535,1035 475,950" fill="#43663c" stroke="#8fb872" strokeWidth="2.5" />
            <polygon points="210,1260 390,1065 420,1090 245,1295" fill="#43663c" stroke="#8fb872" strokeWidth="2.5" />
            <polygon points="625,995 775,1015 765,1135 635,1075" fill="#43663c" stroke="#8fb872" strokeWidth="2" />
            <polygon points="745,1220 935,1195 965,1375 855,1465 735,1395 620,1360" fill="#4a6e42" stroke="#8fb872" strokeWidth="3" />
            <text x="390" y="725" fill="#e5c158" fontSize="26" fontWeight="bold" fontFamily="sans-serif">MANILA</text>
            <text x="120" y="690" fill="#639bb5" fontSize="26" letterSpacing="4" fontFamily="sans-serif">SOUTH CHINA SEA</text>
            {/* Pulau Lubang Merah */}
            <polygon points="446,826 474,832 478,848 450,844" fill="#d93829" stroke="#ffd166" strokeWidth="3" />
            <circle cx="462" cy="837" r={22 + Math.sin(t * 6) * 8} fill="none" stroke="#ff4d3d" strokeWidth="3" />
            <rect x="135" y="810" width="285" height="50" rx="6" fill="#0d1e29" stroke="#e5c158" strokeWidth="2" />
            <text x="277" y="844" textAnchor="middle" fill="#ffd166" fontSize="25" fontWeight="bold" fontFamily="sans-serif">LUBANG ISLAND</text>
          </svg>
          {/* Overlay Topografi Lubang */}
          <svg
            viewBox="0 0 1080 1920"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: interpolate(t, [3.6, 5.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            }}
          >
            <rect width="1080" height="1920" fill="#0b1a1e" />
            <polygon points="190,420 460,330 740,360 890,560 930,960 830,1410 560,1560 280,1450 160,1040" fill="#1b3622" stroke="#759e58" strokeWidth="5" />
            <polygon points="320,460 720,450 755,1380 340,1410" fill="#274f2d" opacity="0.9" />
            <text x="515" y="395" fill="#e5c158" fontSize="28" fontWeight="bold" fontFamily="sans-serif">VIGO • TILIK</text>
            <text x="615" y="1090" fill="#ffd166" fontSize="28" fontWeight="bold" fontFamily="sans-serif">▲ Mount Gonting (417m)</text>
            <text x="415" y="1220" fill="#ffd166" fontSize="28" fontWeight="bold" fontFamily="sans-serif">▲ Peak 618m</text>
            <rect x="90" y="130" width="900" height="88" rx="10" fill="#091412" stroke="#c9a642" strokeWidth="2" />
            <text x="540" y="185" textAnchor="middle" fill="#f0cf6e" fontSize="32" fontWeight="bold" letterSpacing="3" fontFamily="sans-serif">PULAU LUBANG, FILIPINA • 1945–1974</text>
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 2: GEMERISIK DAUN & LANGKAH TANPA SUARA */}
      {s2 > 0 && (
        <AbsoluteFill style={{ opacity: s2 }}>
          <JungleBg t={t} warm={0.35} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%', transform: `scale(${interpolate(t - 8, [0, 9.2], [1.02, 1.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
            <OnodaSVG t={t} x={520} y={1320} scale={1.85} rifle={true} headTurn={Math.sin((t - 8) * 1.6) * 1.4} />
            <g transform="translate(760, 560)">
              <circle cx="0" cy="0" r={(((t - 8) * 110) % 240) + 20} fill="none" stroke="#e5c158" strokeWidth="4" opacity="0.7" />
              <polygon points="0,0 130,-55 95,10 155,40 35,35" fill="#476e34" transform={`rotate(${Math.sin((t - 8) * 9) * 10})`} />
            </g>
            <polygon points="0,1450 380,1320 260,1520 440,1620 0,1920" fill="#060d08" />
            <polygon points="1080,1420 710,1290 830,1500 660,1640 1080,1920" fill="#060d08" />
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 3: TAHUN 1945 BERLALU & DUNIA DAMAI */}
      {s3 > 0 && (
        <AbsoluteFill style={{ opacity: s3 }}>
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id="skyP" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1d3547" />
                <stop offset="48%" stopColor="#c99e48" />
                <stop offset="56%" stopColor="#132618" />
                <stop offset="100%" stopColor="#070f09" />
              </linearGradient>
            </defs>
            <rect width="1080" height="1920" fill="url(#skyP)" />
            <circle cx="540" cy="860" r="190" fill="#ffe49e" opacity="0.85" />
            <polygon points="0,960 0,840 90,840 90,780 170,780 170,860 260,860 260,740 350,740 350,850 460,850 460,760 560,760 560,840 690,840 690,720 790,720 790,830 910,830 910,770 1000,770 1000,850 1080,850 1080,960" fill="#26383b" />
            <g transform={`translate(${interpolate(t - 17.2, [1.5, 8.2], [180, 920], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}, 540)`}>
              <polygon points="-35,0 35,0 10,14 -20,12" fill="#fff8e3" />
              <polygon points="-5,0 -35,-38 15,-12" fill="#fff8e3" transform={`rotate(${Math.sin((t - 17.2) * 8) * 18})`} />
            </g>
            <text x="540" y="390" textAnchor="middle" fill="#fff5d6" fontSize="165" fontWeight="900" letterSpacing="10" fontFamily="sans-serif">
              {Math.floor(interpolate(t - 17.2, [0.5, 6.5], [1945, 1955], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))}
            </text>
            <text x="540" y="455" textAnchor="middle" fill="#f0cf6e" fontSize="34" fontWeight="bold" letterSpacing="6" fontFamily="sans-serif">
              PERANG DUNIA II TELAH USAI
            </text>
            <polygon points="0,955 1080,955 1080,1920 0,1920" fill="#09140c" />
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 4: SELEBARAN MENYERAH JATUH DARI LANGIT */}
      {s4 > 0 && (
        <AbsoluteFill style={{ opacity: s4 }}>
          <JungleBg t={t} warm={0.65} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
            {[
              { x: 270, spd: 155, rot: -14, label: 'I CEASE RESISTANCE', delay: 0 },
              { x: 760, spd: 175, rot: 16, label: 'I SURRENDER', delay: 0.4 },
              { x: 520, spd: 145, rot: -8, label: 'I SURRENDER', delay: 1.1 },
            ].map((lf, i) => {
              const lt = Math.max(0, t - 25.8 - lf.delay);
              return (
                <g key={i} transform={`translate(${lf.x + Math.sin(lt * 2.5) * 45}, ${-160 + lt * lf.spd}) rotate(${lf.rot})`}>
                  <rect x="-130" y="-175" width="260" height="350" rx="4" fill="#f2e6c9" stroke="#bfa97a" strokeWidth="3" />
                  <rect x="-130" y="-175" width="24" height="350" fill="#c9362c" />
                  <rect x="-106" y="-175" width="24" height="350" fill="#23487a" />
                  <text x="15" y="-50" textAnchor="middle" fill="#c9362c" fontSize="24" fontWeight="900" fontFamily="sans-serif">{lf.label}</text>
                  <rect x="-65" y="10" width="165" height="65" fill="#235c75" />
                  <text x="18" y="48" textAnchor="middle" fill="#f2e6c9" fontSize="16" fontWeight="bold" fontFamily="sans-serif">ATTENTION SOLDIERS</text>
                </g>
              );
            })}
            <g transform="translate(540, 1280)">
              <polygon points="-240,340 -80,40 -10,20 40,95 -85,360" fill="#2c331b" />
              <polygon points="-95,45 -25,-25 35,-10 55,45 10,95 -65,85" fill="#e6e2d3" />
              <line x1="-110" y1="-70" x2="110" y2="110" stroke="#c9362c" strokeWidth="14" strokeLinecap="round" />
              <line x1="110" y1="-70" x2="-110" y2="110" stroke="#c9362c" strokeWidth="14" strokeLinecap="round" />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 5: MERAWAT SENAPAN ARISAKA & BERTAHAN HIDUP */}
      {s5 > 0 && (
        <AbsoluteFill style={{ opacity: s5 }}>
          <JungleBg t={t} warm={0.45} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
            <rect x="70" y="220" width="940" height="520" rx="18" fill="#0b170f" opacity="0.9" stroke="#c9a642" strokeWidth="3" />
            <text x="540" y="285" textAnchor="middle" fill="#e5c158" fontSize="30" fontWeight="bold" letterSpacing="4" fontFamily="sans-serif">
              SENAPAN ARISAKA TYPE 99
            </text>
            <RifleSVG x={540} y={490} rot={-18} scale={0.95} glint={((t - 33) * 0.45) % 1} />
            <g transform={`translate(${540 + Math.sin((t - 33) * 4.5) * 140}, ${465 - Math.sin((t - 33) * 4.5) * 45})`}>
              <polygon points="-38,-22 38,-22 44,34 -44,34" fill="#d9cfb8" />
            </g>
            {/* Buah Hutan & Desa */}
            <rect x="70" y="780" width="450" height="460" rx="18" fill="#0b170f" opacity="0.9" stroke="#597a41" strokeWidth="3" />
            <circle cx="250" cy="1035" r="54" fill="#4f331c" />
            <path d="M 305 935 Q 380 980 350 1075 Q 320 1025 305 935 Z" fill="#f0cf59" />
            <text x="295" y="1195" textAnchor="middle" fill="#d7e6cf" fontSize="26" fontWeight="bold" fontFamily="sans-serif">BERTAHAN DI HUTAN</text>

            <rect x="560" y="780" width="450" height="460" rx="18" fill="#0b170f" opacity="0.9" stroke="#597a41" strokeWidth="3" />
            <polygon points="675,1015 785,945 895,1015" fill="#4f331c" />
            <rect x="700" y="1015" width="170" height="75" fill="#2e1e11" />
            <rect x="760" y="1032" width="32" height="32" fill="#e5a93b" />
            <text x="785" y="1195" textAnchor="middle" fill="#d7e6cf" fontSize="26" fontWeight="bold" fontFamily="sans-serif">DESA SEKITAR LUBANG</text>
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 6: REKAN GUGUR / MENYERAH -> SENDIRIAN */}
      {s6 > 0 && (
        <AbsoluteFill style={{ opacity: s6 }}>
          <JungleBg t={t} warm={0.3} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%', transform: `scale(${interpolate(t - 43, [4.5, 8.2], [0.95, 1.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
            <g opacity={interpolate(t - 43, [1.2, 3.4], [0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <OnodaSVG t={t} x={250} y={1060} scale={0.86} weathered={true} rifle={true} />
            </g>
            <g opacity={interpolate(t - 43, [3.2, 5.4], [0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <OnodaSVG t={t} x={830} y={1060} scale={0.86} weathered={true} rifle={true} />
            </g>
            <OnodaSVG t={t} x={540} y={1050} scale={0.98} weathered={true} rifle={true} />
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 7: MENOLAK PERCAYA SAMPAI PERINTAH KOMANDAN */}
      {s7 > 0 && (
        <AbsoluteFill style={{ opacity: s7 }}>
          <JungleBg t={t} warm={0.55} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%', transform: `scale(${interpolate(t - 51.5, [0, 6.8], [1.05, 1.24], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
            <OnodaSVG t={t} x={540} y={1350} scale={1.92} weathered={true} rifle={true} />
            <rect x="140" y="160" width="800" height="84" rx="8" fill="#0b140d" opacity="0.9" stroke="#e5c158" strokeWidth="2.5" />
            <text x="540" y="214" textAnchor="middle" fill="#f0cf6e" fontSize="32" fontWeight="bold" letterSpacing="4" fontFamily="sans-serif">
              SETIA PADA PERINTAH TERAKHIR
            </text>
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 8: MARET 1974 — PERINTAH GENCATAN SENJATA */}
      {s8 > 0 && (
        <AbsoluteFill style={{ opacity: s8 }}>
          <JungleBg t={t} warm={0.75} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
            <rect x="220" y="145" width="640" height="92" rx="10" fill="#142418" stroke="#f0cf6e" strokeWidth="3" />
            <text x="540" y="204" textAnchor="middle" fill="#ffe38f" fontSize="44" fontWeight="900" letterSpacing="6" fontFamily="sans-serif">
              MARET 1974
            </text>
            {/* Komandan */}
            <g transform="translate(310, 1080) scale(0.95)">
              <polygon points="-120,-240 120,-240 105,220 -105,220" fill="#2d3b42" />
              <polygon points="-32,-245 32,-245 0,-110" fill="#ebe9df" />
              <polygon points="-50,-385 50,-385 54,-325 36,-282 0,-268 -36,-282 -54,-325" fill="#c49b66" />
              <polygon points="-54,-385 54,-385 48,-422 -48,-422" fill="#242926" />
              <rect x="-42" y="-354" width="32" height="18" fill="none" stroke="#141715" strokeWidth="4" />
              <rect x="10" y="-354" width="32" height="18" fill="none" stroke="#141715" strokeWidth="4" />
              {/* Surat Perintah */}
              <rect
                x="95"
                y="-135"
                width={210 * interpolate(t - 58.3, [0.8, 3.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
                height="240"
                fill="#f5ebd1"
                stroke="#c9a642"
                strokeWidth="4"
              />
              <text x="200" y="-80" textAnchor="middle" fill="#9e241b" fontSize="22" fontWeight="bold" fontFamily="sans-serif">
                PERINTAH RESMI
              </text>
            </g>
            <OnodaSVG t={t} x={785} y={1080} scale={0.94} weathered={true} headTurn={-1.2} />
          </svg>
        </AbsoluteFill>
      )}

      {/* SCENE 9: MELETAKKAN SENJATA & HORMAT TERAKHIR */}
      {s9 > 0 && (
        <AbsoluteFill style={{ opacity: s9 }}>
          <JungleBg t={t} warm={0.95} />
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
            <circle cx="540" cy="760" r="380" fill="#f0cf6e" opacity="0.18" />
            <OnodaSVG
              t={t}
              x={540}
              y={1040}
              scale={0.98}
              saluting={spring({ frame: Math.max(0, Math.floor((t - 69.2) * 30)), fps: 30, config: { damping: 14 } }) > 0.35}
            />
            <RifleSVG x={540} y={1660} rot={0} scale={0.85} glint={0.5} />
            <g opacity={interpolate(t - 67, [6.5, 8.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <rect x="110" y="140" width="860" height="165" rx="14" fill="#09130c" opacity="0.92" stroke="#e5c158" strokeWidth="3" />
              <text x="540" y="212" textAnchor="middle" fill="#ffe38f" fontSize="54" fontWeight="900" letterSpacing="6" fontFamily="sans-serif">
                HIROO ONODA
              </text>
              <text x="540" y="268" textAnchor="middle" fill="#d7e6cf" fontSize="28" fontWeight="bold" letterSpacing="4" fontFamily="sans-serif">
                29 TAHUN KESETIAAN • 1945–1974
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* SUBTITLE SINKRON SRT */}
      {sub && (
        <div style={{ position: 'absolute', left: 64, right: 64, bottom: 195, display: 'flex', justifyContent: 'center', opacity: subFade, pointerEvents: 'none' }}>
          <div style={{ backgroundColor: 'rgba(7, 15, 10, 0.86)', border: '1.5px solid rgba(229, 193, 88, 0.45)', borderRadius: 16, padding: '22px 30px', textAlign: 'center' }}>
            <span style={{ color: '#f8f6ec', fontSize: 36, fontWeight: 700, lineHeight: 1.4, fontFamily: 'system-ui, sans-serif' }}>
              {sub.text}
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};