```react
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

  const intro = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const einsteinIn = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 90 } });
  const titleIn = spring({ frame: frame - 16, fps, config: { damping: 14, stiffness: 105 } });

  const chalkDraw = interpolate(frame, [30, 95], [460, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const formulaOpacity = interpolate(frame, [35, 65], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardIn = spring({ frame: frame - 85, fps, config: { damping: 14, stiffness: 100 } });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isWriting = frame >= 30 && frame <= 95;
  const handX = Math.sin(frame / 4) * (isWriting ? 10 : 2);
  const handY = Math.cos(frame / 5) * (isWriting ? 6 : 2);
  const breathe = Math.sin(frame / 20) * 3;
  const orbitDeg = interpolate(frame, [0, durationInFrames], [0, 220]);
  const einsteinY = interpolate(einsteinIn, [0, 1], [160, 0]) + breathe;
  const titleY = interpolate(titleIn, [0, 1], [-30, 0]);
  const cardY = interpolate(cardIn, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111619',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#F1F5F9',
        opacity: fadeOut,
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          {/* Tekstur Papan Tulis & Debu Kapur */}
          <filter id="chalkboardTex" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="7" result="noise" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.85  0 0 0 0 0.88  0 0 0 0 0.9  0 0 0 0.08 0"
              in="noise"
              result="dust"
            />
            <feBlend mode="screen" in="SourceGraphic" in2="dust" />
          </filter>

          {/* Tekstur Garis Kapur */}
          <filter id="chalkStroke" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" />
          </filter>

          {/* Pencahayaan Studio Papan Tulis */}
          <radialGradient id="boardLight" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#263138" />
            <stop offset="55%" stopColor="#171E22" />
            <stop offset="100%" stopColor="#0C1012" />
          </radialGradient>

          {/* Shading Kulit Wajah & Tangan */}
          <radialGradient id="skinGrad" cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#F7D3B5" />
            <stop offset="65%" stopColor="#E1A67E" />
            <stop offset="100%" stopColor="#B97852" />
          </radialGradient>

          {/* Shading Sweater Rajut */}
          <linearGradient id="sweaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#525B66" />
            <stop offset="55%" stopColor="#373F47" />
            <stop offset="100%" stopColor="#1F2429" />
          </linearGradient>

          {/* Pola Tekstur Rajutan Sweater */}
          <pattern id="knitPattern" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 7 L7 0 L14 7 M0 14 L7 7 L14 14" stroke="#000000" strokeOpacity="0.18" strokeWidth="1.8" fill="none" />
            <path d="M2 7 L7 2 L12 7" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" fill="none" />
          </pattern>

          {/* Gradasi Rambut Perak */}
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#DCE2E8" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Background Papan Tulis Bertekstur */}
        <rect width="1080" height="1920" fill="url(#boardLight)" filter="url(#chalkboardTex)" />
        <rect x="10" y="10" width="1060" height="1900" fill="none" stroke="#3E2723" strokeWidth="20" />

        {/* Ilustrasi Kapur di Papan Tulis */}
        <g opacity={intro} filter="url(#chalkStroke)">
          {/* Orbit Atom */}
          <g transform={'translate(275, 580) rotate(' + orbitDeg + ')'}>
            <circle cx="0" cy="0" r="13" fill="#FACC15" />
            <ellipse cx="0" cy="0" rx="125" ry="44" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeDasharray="10 6" transform="rotate(30)" />
            <ellipse cx="0" cy="0" rx="125" ry="44" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeDasharray="10 6" transform="rotate(-30)" />
            <ellipse cx="0" cy="0" rx="125" ry="44" fill="none" stroke="#E2E8F0" strokeWidth="3.5" strokeOpacity="0.7" transform="rotate(90)" />
          </g>

          {/* Gelombang Sinus Kapur */}
          <path
            d="M 85 810 Q 155 725, 225 810 T 365 810 T 505 810"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="460"
            strokeDashoffset={chalkDraw}
          />
          <line x1="80" y1="810" x2="525" y2="810" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 6" />

          {/* Rumus E = mc² */}
          <g opacity={formulaOpacity}>
            <text x="85" y="995" fill="#FACC15" fontSize="124" fontWeight="800" fontFamily="monospace" letterSpacing="4">
              E = mc²
            </text>
            <path
              d="M 85 1025 L 520 1025"
              stroke="#F1F5F9"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="460"
              strokeDashoffset={chalkDraw}
            />
            <text x="90" y="1090" fill="#94A3B8" fontSize="28" fontFamily="monospace">
              p = mv  •  λ = h/p  •  c = 3×10⁸ m/s
            </text>
          </g>
        </g>

        {/* Karakter Albert Einstein Detail (Proporsi 3/4 Portrait di Kanan) */}
        <g transform={'translate(0, ' + einsteinY + ')'} opacity={einsteinIn}>
          {/* Rambut Belakang Mengembang */}
          <path
            d="M 675 885 Q 605 845 628 775 Q 595 705 660 660 Q 655 585 738 585 Q 785 525 865 555 Q 945 545 975 615 Q 1035 655 1015 735 Q 1055 805 1000 865 Q 965 920 905 900 Z"
            fill="#94A3B8"
          />
          <path
            d="M 685 875 Q 625 835 645 770 Q 618 710 675 670 Q 675 600 748 598 Q 795 545 865 572 Q 935 565 962 628 Q 1012 665 995 738 Q 1030 798 982 855 Q 945 900 895 885 Z"
            fill="url(#hairGrad)"
          />

          {/* Tubuh & Sweater Rajut */}
          <path
            d="M 640 1920 L 665 1295 Q 680 1125 785 1085 L 950 1085 Q 1065 1120 1080 1310 L 1080 1920 Z"
            fill="url(#sweaterGrad)"
          />
          <path
            d="M 640 1920 L 665 1295 Q 680 1125 785 1085 L 950 1085 Q 1065 1120 1080 1310 L 1080 1920 Z"
            fill="url(#knitPattern)"
          />
          {/* Lipatan Lengan Kanan & Saku */}
          <path d="M 940 1280 Q 905 1540 945 1780 L 1010 1790" stroke="#1F2429" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M 740 1440 Q 825 1475 905 1445" stroke="#1F2429" strokeWidth="6" fill="none" strokeOpacity="0.5" strokeLinecap="round" />

          {/* Kerah Kemeja Biru Muda & Leher */}
          <path d="M 760 1065 L 835 1155 L 910 1065 L 890 1020 L 780 1020 Z" fill="#BFDBFE" />
          <path d="M 792 975 L 792 1065 Q 835 1105 878 1065 L 878 975 Z" fill="#D49A74" />
          <ellipse cx="835" cy="995" rx="46" ry="18" fill="#A96E4B" opacity="0.55" />

          {/* Kerah Sweater Ribbed */}
          <path
            d="M 748 1085 Q 835 1175 922 1085"
            fill="none"
            stroke="#475569"
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* Kepala & Wajah Detail */}
          <g transform="rotate(-3 830 820)">
            {/* Telinga */}
            <ellipse cx="928" cy="830" rx="22" ry="34" fill="#D99B78" />
            <path d="M 926 815 Q 936 830 924 845" stroke="#A96E4B" strokeWidth="4" fill="none" />

            {/* Bentuk Wajah */}
            <path
              d="M 730 785 Q 730 675 830 675 Q 930 675 930 785 Q 930 915 882 965 Q 830 1005 778 965 Q 730 915 730 785 Z"
              fill="url(#skinGrad)"
            />

            {/* Kerutan Dahi */}
            <path d="M 775 725 Q 830 715 880 725" stroke="#C6845E" strokeWidth="3" fill="none" opacity="0.6" />
            <path d="M 785 742 Q 830 734 870 742" stroke="#C6845E" strokeWidth="2.5" fill="none" opacity="0.5" />

            {/* Alis Putih Lebat */}
            <path d="M 748 776 Q 782 756 814 776" stroke="#F8FAFC" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M 848 776 Q 882 756 914 776" stroke="#F8FAFC" strokeWidth="13" strokeLinecap="round" fill="none" />

            {/* Mata Detail */}
            <ellipse cx="782" cy="802" rx="18" ry="12" fill="#FFFFFF" />
            <ellipse cx="880" cy="802" rx="18" ry="12" fill="#FFFFFF" />
            <circle cx="780" cy="802" r="9" fill="#3E2723" />
            <circle cx="878" cy="802" r="9" fill="#3E2723" />
            <circle cx="777" cy="799" r="3" fill="#FFFFFF" />
            <circle cx="875" cy="799" r="3" fill="#FFFFFF" />
            <path d="M 762 798 Q 782 786 802 798" stroke="#8C583A" strokeWidth="3.5" fill="none" />
            <path d="M 860 798 Q 880 786 900 798" stroke="#8C583A" strokeWidth="3.5" fill="none" />

            {/* Hidung & Garis Senyum */}
            <path d="M 830 790 Q 842 842 824 862 Q 838 868 846 860" stroke="#B97852" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M 765 880 Q 752 910 768 932" stroke="#C6845E" strokeWidth="3" fill="none" opacity="0.6" />
            <path d="M 895 880 Q 908 910 892 932" stroke="#C6845E" strokeWidth="3" fill="none" opacity="0.6" />

            {/* Kumis Putih Lebat Bertekstur */}
            <path
              d="M 754 904 Q 795 868 830 882 Q 865 868 906 904 Q 896 936 830 924 Q 764 936 754 904 Z"
              fill="#CBD5E1"
            />
            <path
              d="M 760 900 Q 798 868 830 882 Q 862 868 900 900 Q 888 926 830 916 Q 772 926 760 900 Z"
              fill="#F8FAFC"
            />
            {/* Senyum Hangat */}
            <path d="M 800 944 Q 830 956 860 944" stroke="#9A5B44" strokeWidth="4" strokeLinecap="round" fill="none" />

            {/* Helai Rambut Depan */}
            <path d="M 720 745 Q 702 685 752 652 Q 805 630 848 655 Q 895 628 938 668 Q 958 705 936 750 Q 912 695 842 690 Q 770 692 720 745 Z" fill="#F8FAFC" />
          </g>

          {/* Lengan & Tangan Memegang Kapur */}
          <path
            d="M 695 1275 Q 605 1175 568 1030 L 635 1008 Q 685 1135 762 1220 Z"
            fill="url(#sweaterGrad)"
          />
          <path
            d="M 695 1275 Q 605 1175 568 1030 L 635 1008 Q 685 1135 762 1220 Z"
            fill="url(#knitPattern)"
          />
          {/* Manset Lengan */}
          <path d="M 564 1032 L 638 1005" stroke="#475569" strokeWidth="18" strokeLinecap="round" />

          {/* Tangan & Kapur Bergerak */}
          <g transform={'translate(' + handX + ', ' + handY + ')'}>
            <ellipse cx="585" cy="995" rx="28" ry="22" fill="url(#skinGrad)" transform="rotate(-25 585 995)" />
            {/* Kapur Putih */}
            <rect x="515" y="968" width="66" height="15" rx="5" fill="#FFFFFF" transform="rotate(-22 548 975)" />
            {/* Jari Telunjuk & Ibu Jari */}
            <path d="M 578 978 Q 550 968 538 978" stroke="#E1A67E" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M 588 996 Q 558 996 546 988" stroke="#D99B78" strokeWidth="12" strokeLinecap="round" fill="none" />
          </g>
        </g>
      </svg>

      {/* Judul Atas */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: 64,
          right: 64,
          opacity: titleIn,
          transform: 'translateY(' + titleY + 'px)',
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
            marginBottom: 18,
          }}
        >
          FISIKA KLASIK • ALBERT EINSTEIN
        </div>
        <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.15 }}>
          Satu Rumus yang Mengubah{' '}
          <span style={{ color: '#FACC15' }}>Dunia Modern</span>
        </div>
      </div>

      {/* Kartu Penjelasan Bawah Kiri */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          left: 64,
          width: 490,
          opacity: cardIn,
          transform: 'translateY(' + cardY + 'px)',
          fontSize: 32,
          lineHeight: 1.45,
          color: '#CBD5E1',
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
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
```