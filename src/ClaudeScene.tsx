/* =====================================================================
   ClaudeScene.tsx  —  Bedah Dunia: "Sebenarnya Kuota Internet Itu Apa?"
   Remotion • 16:9 (1920x1080) • 30 FPS • 1 file • hanya 'remotion' + 'react'

   ASET di folder public/ (nama file sama persis):
     Generated_Audio_December_10__2026_-_12_11PM.wav   (voice over, 378,64 detik)
     1000123466.png  → ponsel        1000123467.png → kardus
     1000123468.png  → amplop        1000123469.png → menara BTS
     1000123497.png  → jalan raya (tampak atas)

   DURASI: set durationInFrames = 11360 di <Composition> (= 378,64 dtk x 30 fps).
   Semua scene dihitung dari rasio durationInFrames (useVideoConfig), jadi
   kalau durasi diubah, seluruh timeline ikut menyesuaikan.
   ===================================================================== */
import React, { createContext, useContext } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* ------------------------------ 1. KONFIGURASI ------------------------------ */
const AUDIO_FILE = 'Generated_Audio_December_10__2026_-_12_11PM.wav';
const AUDIO_SECONDS = 378.64; // panjang voice over; dipakai untuk memetakan detik → frame
const IMG = {
  phone: '1000123466.png',
  boxes: '1000123467.png',
  envelope: '1000123468.png',
  tower: '1000123469.png',
  road: '1000123497.png',
};
const C = {
  bg: '#090d16',
  sky: '#38bdf8',
  gold: '#fbbf24',
  ink: '#f8fafc',
  soft: '#cbd5e1',
  mute: '#94a3b8',
  red: '#fb7185',
  green: '#34d399',
  violet: '#a78bfa',
};
const FONT = "'Inter','SF Pro Display','Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SF Mono',Menlo,Consolas,monospace";
const W = 1920;
const H = 1080;
const OVERLAP = 10; // frame tumpang-tindih antar scene untuk transisi halus

const CHAPTERS = [
  { t: 0, name: 'Pembuka · Apa yang kamu beli?' },
  { t: 106, name: 'Bab 2 · Perjalanan satu klik' },
  { t: 199.27, name: 'Bab 3 · Kenapa kuota dijual?' },
  { t: 286.9, name: 'Bab 4 · Kuota malam & aplikasi' },
];

/* ------------------------------ 2. UTILITAS ------------------------------ */
const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const rise = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...CL, easing: EASE });
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pad = (n: number, len: number) => {
  let s = String(Math.floor(n));
  while (s.length < len) s = '0' + s;
  return s;
};
const pop = (f: number, fps: number, delay = 0) =>
  spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 130, mass: 0.7 } });
const pc = (f: number, fps: number, delay = 0) => Math.min(1, Math.max(0, pop(f, fps, delay)));
const tx = (
  size: number,
  color: string = C.ink,
  weight = 700,
  extra: React.CSSProperties = {},
): React.CSSProperties => ({ fontFamily: FONT, fontSize: size, color, fontWeight: weight, ...extra });

const along = (pts: number[][], t: number): number[] => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) {
      const k = segs[i] ? d / segs[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
};
const qpts = (a: number[], c: number[], b: number[], n = 24): number[][] => {
  const out: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push([
      (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
      (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
};
const poly = (pts: number[][]) => pts.map((p) => p[0] + ',' + p[1]).join(' ');

/* Konteks: tiap scene tahu durasinya sendiri (frame) */
const BeatCtx = createContext({ dur: 120 });
const useBeat = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { dur } = useContext(BeatCtx);
  return { f, fps, dur, p: Math.min(1, Math.max(0, f / dur)) };
};

/* ------------------------------ 3. KOMPONEN DASAR ------------------------------ */
type VO = Record<string, any>;
type VC = React.FC<{ o: VO }>;

const Glass: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))',
      border: '1px solid rgba(255,255,255,0.18)',
      borderRadius: 32,
      backdropFilter: 'blur(20px)',
      boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'relative', width: 900, height: 760 }}>{children}</div>
);
const Svg: React.FC<{ children?: React.ReactNode; clip?: boolean }> = ({ children, clip }) => (
  <svg
    viewBox="0 0 900 760"
    width={900}
    height={760}
    style={{ position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible' }}
  >
    {children}
  </svg>
);

/* gambar PNG 720x1080: titik (ox,oy) pada gambar diletakkan di (cx,cy) stage */
const Pic: React.FC<{
  src: string; cx: number; cy: number; s: number; ox?: number; oy?: number; style?: React.CSSProperties;
}> = ({ src, cx, cy, s, ox = 360, oy = 540, style }) => (
  <Img
    src={staticFile(src)}
    style={{
      position: 'absolute', width: 720 * s, height: 1080 * s, left: cx - ox * s, top: cy - oy * s,
      transformOrigin: `${ox * s}px ${oy * s}px`, ...style,
    }}
  />
);
const TOWER_FX = 'invert(1) drop-shadow(0 0 18px rgba(56,189,248,.85))';

const NoSign: React.FC<{ cx: number; cy: number; r: number; delay?: number }> = ({ cx, cy, r, delay = 0 }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps, delay);
  const a = r * 0.707;
  return (
    <g opacity={s} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * s})`}>
      <circle r={r} fill="none" stroke={C.red} strokeWidth={r * 0.1} />
      <line x1={-a} y1={-a} x2={a} y2={a} stroke={C.red} strokeWidth={r * 0.1} strokeLinecap="round" />
    </g>
  );
};

const ICON: Record<string, React.ReactNode> = {
  wave: <path d="M4 32 q7 -22 14 0 t14 0 t14 0 t14 0" />,
  bolt: <path d="M36 4 L14 36 H30 L26 60 L50 26 H34 Z" />,
  tower: (
    <g>
      <path d="M32 8 V16 M32 16 L19 58 M32 16 L45 58 M24 40 H40 M27 28 H37 M15 58 H49" />
      <path d="M23 10 Q18 14 18 20 M41 10 Q46 14 46 20" />
    </g>
  ),
  land: <path d="M4 52 H60 M8 52 L24 26 L36 42 L44 32 L58 52" />,
  cable: <path d="M4 20 C30 20 34 44 60 44 M4 30 C30 30 34 54 60 54" />,
  server: (
    <g>
      <rect x="10" y="8" width="44" height="14" rx="3" />
      <rect x="10" y="25" width="44" height="14" rx="3" />
      <rect x="10" y="42" width="44" height="14" rx="3" />
      <path d="M18 15 H18.1 M18 32 H18.1 M18 49 H18.1" />
    </g>
  ),
  moon: <path d="M44 8 A24 24 0 1 0 56 44 A20 20 0 0 1 44 8 Z" />,
  key: (
    <g>
      <circle cx="22" cy="38" r="12" />
      <path d="M31 29 L56 8 M46 18 L52 24 M40 24 L45 29" />
    </g>
  ),
  play: <path d="M22 14 L52 32 L22 50 Z" />,
  photo: (
    <g>
      <rect x="6" y="12" width="52" height="40" rx="6" />
      <circle cx="22" cy="26" r="5" />
      <path d="M8 46 L24 34 L36 44 L44 38 L56 48" />
    </g>
  ),
  chat: <path d="M8 12 H56 V42 H32 L18 54 V42 H8 Z" />,
  note: <path d="M24 44 V12 L50 8 V40 M24 44 a6 6 0 1 1 -12 0 a6 6 0 1 1 12 0 M50 40 a6 6 0 1 1 -12 0 a6 6 0 1 1 12 0" />,
};
const Icon: React.FC<{ k: string; size?: number; color?: string; sw?: number }> = ({
  k, size = 80, color = C.sky, sw = 3.5,
}) => (
  <svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke={color} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round">
    {ICON[k]}
  </svg>
);

const Rack: React.FC<{ x: number; y: number; w?: number; f: number; on?: number }> = ({ x, y, w = 280, f, on = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={on}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${i * 74})`}>
        <rect width={w} height={62} rx={14} fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
        <rect x={20} y={24} width={w * 0.45} height={14} rx={7} fill="rgba(56,189,248,.35)" />
        {[0, 1, 2].map((j) => (
          <circle key={j} cx={w - 28 - j * 26} cy={31} r={7}
            fill={rnd(i * 5 + j + Math.floor(f / 7)) > 0.4 ? C.green : C.gold} />
        ))}
      </g>
    ))}
  </g>
);

/* ------------------------------ 4. VISUAL (ilustrasi) ------------------------------ */
const VPhone: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const b = pop(f, fps, 18);
  return (
    <Stage>
      <Pic src={IMG.phone} cx={450} cy={380} s={0.78}
        style={{ opacity: s, transform: `translateY(${Math.sin(f / 24) * 10}px) scale(${0.88 + 0.12 * s})`,
          filter: 'drop-shadow(0 40px 60px rgba(56,189,248,.28))' }} />
      {o.badge && (
        <div style={{ position: 'absolute', left: 560, top: 110, transform: `scale(${b})`, opacity: Math.min(1, b) }}>
          <Glass style={{ padding: '14px 40px', borderRadius: 999, border: `2px solid ${C.gold}` }}>
            <span style={tx(76, C.gold, 800)}>{o.badge}</span>
          </Glass>
        </div>
      )}
    </Stage>
  );
};

const VQmark: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        ...tx(640, C.sky, 900), opacity: s, transform: `scale(${0.7 + 0.3 * s}) rotate(${Math.sin(f / 30) * 3}deg)`,
        textShadow: '0 0 80px rgba(56,189,248,.6)' }}>?</div>
    </Stage>
  );
};

const VBoxes: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const dim = rise(f, 30, 50);
  return (
    <Stage>
      <Pic src={IMG.boxes} cx={450} cy={380} s={1}
        style={{ opacity: (1 - 0.55 * dim) * s, transform: `translateY(${(1 - s) * 60}px)` }} />
      <Svg><NoSign cx={450} cy={380} r={290} delay={30} /></Svg>
    </Stage>
  );
};

const VTank: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <Svg>
        <g opacity={s} transform={`translate(0 ${(1 - s) * 40})`}>
          <rect x={230} y={140} width={440} height={480} rx={80} fill="rgba(56,189,248,.08)" stroke={C.sky}
            strokeWidth={6} strokeDasharray="22 16" />
          <rect x={330} y={96} width={240} height={50} rx={20} fill="none" stroke={C.sky} strokeWidth={6} />
          <text x={450} y={430} textAnchor="middle" fontSize={260} fontWeight={900} fill={C.sky} opacity={0.55}
            fontFamily={FONT}>?</text>
        </g>
        <NoSign cx={450} cy={380} r={300} delay={26} />
      </Svg>
    </Stage>
  );
};

const VWeight: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const d = pc(f, fps, 22);
  return (
    <Stage>
      <Pic src={IMG.phone} cx={450} cy={255} s={0.55}
        style={{ opacity: s, transform: `translateY(${Math.sin(f / 26) * 6}px)` }} />
      <Svg>
        <rect x={170} y={520} width={560} height={40} rx={20} fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.3)" />
        <g opacity={d}>
          <rect x={220} y={580} width={460} height={130} rx={28} fill="rgba(9,13,22,.85)" stroke={C.gold} strokeWidth={4} />
          <text x={450} y={670} textAnchor="middle" fontFamily={MONO} fontSize={80} fontWeight={800} fill={C.gold}>+0 gram</text>
        </g>
      </Svg>
    </Stage>
  );
};

const VDrain: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const e = interpolate(p, [0.12, 0.85], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const v = 10 * (1 - e);
  const col = v < 2 ? C.red : C.sky;
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 40, top: 150, width: 820, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <Glass style={{ padding: '44px 52px' }}>
          <div style={tx(40, C.mute, 600)}>Sisa kuota</div>
          <div style={tx(170, col, 900, { lineHeight: 1.05, letterSpacing: -4 })}>{v.toFixed(1)} GB</div>
          <div style={{ marginTop: 26, height: 30, borderRadius: 15, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}>
            <div style={{ width: `${v * 10}%`, height: '100%', background: col, borderRadius: 15 }} />
          </div>
          <div style={tx(54, C.red, 800, { marginTop: 28, opacity: rise(p * 100, 82, 92) })}>
            Kuota habis
          </div>
        </Glass>
      </div>
    </Stage>
  );
};

const VFade10: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const d = interpolate(p, [0.25, 0.9], [0, 1], CL);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center',
        ...tx(190, C.gold, 900, { letterSpacing: -4 }), opacity: (1 - d) * s, filter: `blur(${d * 14}px)` }}>10 GB</div>
      <Svg>
        {Array.from({ length: 34 }).map((_, i) => {
          const a = rnd(i) * 6.283;
          const r = 40 + d * (260 + rnd(i + 50) * 200);
          return (
            <circle key={i} cx={450 + Math.cos(a) * r * 1.3} cy={355 + Math.sin(a) * r * 0.8}
              r={4 + rnd(i + 9) * 8} fill={i % 3 ? C.gold : C.sky} opacity={d * (1 - d * 0.6)} />
          );
        })}
      </Svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center',
        ...tx(300, C.sky, 900), opacity: rise(p * 100, 45, 80) }}>?</div>
    </Stage>
  );
};

const VBits: VC = () => {
  const { f } = useBeat();
  const cols = 16;
  const rows = 11;
  return (
    <Stage>
      <Svg>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const t = Math.floor(f / 5 + rnd(i) * 10);
          const ch = rnd(i + t * 7.3) > 0.5 ? '1' : '0';
          const op = 0.15 + 0.85 * Math.abs(Math.sin(f / 18 + c * 0.5 + r * 0.7));
          return (
            <text key={i} x={30 + c * 54} y={50 + r * 64} fontFamily={MONO} fontSize={46} fontWeight={700}
              fill={ch === '1' ? C.sky : C.gold} opacity={op * 0.8}>{ch}</text>
          );
        })}
      </Svg>
    </Stage>
  );
};

const VMedia3: VC = () => {
  const { f, fps } = useBeat();
  const items: string[][] = [['photo', 'Foto'], ['chat', 'Chat'], ['play', 'Video']];
  return (
    <Stage>
      {items.map((it, i) => {
        const s = pc(f, fps, i * 14);
        return (
          <div key={it[0]} style={{ position: 'absolute', left: 20 + i * 290, top: 200, width: 260, opacity: s,
            transform: `translateY(${(1 - s) * 50}px) scale(${0.85 + 0.15 * s})` }}>
            <Glass style={{ height: 340, display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 26 }}>
              <Icon k={it[0]} size={150} color={i === 1 ? C.gold : C.sky} sw={3} />
              <span style={tx(46, C.ink, 700)}>{it[1]}</span>
            </Glass>
          </div>
        );
      })}
    </Stage>
  );
};

const VDigits: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const rev = !!o.reveal;
  const tiles = rev ? ['1', '0'] : ['?', '?'];
  return (
    <Stage>
      {tiles.map((t, i) => {
        const s = pc(f, fps, i * 10);
        const col = i ? C.gold : C.sky;
        const flick = rev ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(f / 8 + i));
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + i * 420, top: 150, width: 360, opacity: s }}>
            <Glass style={{ height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: col }}>
              <span style={{ fontFamily: MONO, fontSize: 340, fontWeight: 900, color: col, opacity: flick,
                textShadow: `0 0 60px ${col}88` }}>{t}</span>
            </Glass>
          </div>
        );
      })}
    </Stage>
  );
};

const VBit: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const v = Math.floor(f / 24) % 2 === 0 ? '1' : '0';
  const col = v === '1' ? C.sky : C.gold;
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 250, top: 110, width: 400, height: 400, borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `radial-gradient(circle, ${col}33, transparent 70%)`, border: `4px solid ${col}`,
        boxShadow: `0 0 90px ${col}66`, transform: `scale(${0.8 + 0.2 * s})`, opacity: s }}>
        <span style={{ fontFamily: MONO, fontSize: 280, fontWeight: 900, color: col }}>{v}</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 570, textAlign: 'center', ...tx(72, C.ink, 800) }}>1 bit</div>
    </Stage>
  );
};

const VByte: VC = () => {
  const { f, fps } = useBeat();
  return (
    <Stage>
      {Array.from({ length: 8 }).map((_, i) => {
        const s = pc(f, fps, i * 7);
        const v = rnd(i + 3) > 0.45 ? '1' : '0';
        return (
          <div key={i} style={{ position: 'absolute', left: i * 100 + 4, top: 200, width: 92, height: 130, opacity: s,
            transform: `translateY(${(1 - s) * -60}px)` }}>
            <Glass style={{ height: '100%', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: MONO, fontSize: 80, fontWeight: 800, color: v === '1' ? C.sky : C.gold }}>{v}</span>
            </Glass>
          </div>
        );
      })}
      <Svg>
        <path d="M 4 360 V 395 H 796 V 360" fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={900} strokeDashoffset={(1 - rise(f, 50, 80)) * 900} />
      </Svg>
      <div style={{ position: 'absolute', left: 0, width: 800, top: 430, textAlign: 'center',
        ...tx(70, C.gold, 800), opacity: rise(f, 62, 84) }}>8 bit = 1 byte</div>
    </Stage>
  );
};

const VClimb: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const e = interpolate(p, [0.05, 0.92], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  const n = Math.pow(10, 9 * e);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, opacity: s }}>
        <Glass style={{ padding: '52px 30px', textAlign: 'center' }}>
          <div style={{ fontFamily: MONO, fontSize: 98, fontWeight: 900, color: C.gold, letterSpacing: -2 }}>{fmt(n)}</div>
          <div style={tx(56, C.ink, 700, { marginTop: 6 })}>byte</div>
          <div style={{ margin: '40px 30px 0', height: 22, borderRadius: 11, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}>
            <div style={{ width: `${e * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.sky}, ${C.gold})` }} />
          </div>
        </Glass>
      </div>
    </Stage>
  );
};

const VPlayer: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const mode: string = o.mode || 'play';
  const s = pc(f, fps);
  const cut = mode === 'cut' ? rise(f, 14, 70) : 0;
  const ms = Math.floor(f * 33.3) % 1000;
  const cx = interpolate(f, [8, 40], [740, 470], CL);
  const cy = interpolate(f, [8, 40], [540, 375], CL);
  const rip = f > 44 ? (f - 44) / 24 : 0;
  const tiles: React.ReactNode[] = [];
  if (mode === 'cut') {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        const i = r * 8 + c;
        const dx = (c - 3.5) * cut * 62 + (rnd(i) - 0.5) * cut * 70;
        const dy = (r - 2) * cut * 54 + (rnd(i + 40) - 0.5) * cut * 60;
        tiles.push(
          <g key={i} transform={`translate(${90 + c * 90 + dx + 45} ${150 + r * 81 + dy + 40}) scale(${1 - cut * 0.32})`}>
            <rect x={-43} y={-38} width={86} height={77} rx={10} fill="rgba(56,189,248,.18)" stroke={C.sky} strokeWidth={2} />
            <rect x={-30} y={22} width={34} height={7} rx={3} fill={C.gold} opacity={cut} />
          </g>,
        );
      }
    }
  }
  return (
    <Stage>
      <Svg>
        <defs>
          <linearGradient id="vpg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1e3a5f" /><stop offset="1" stopColor="#0f172a" />
          </linearGradient>
          <clipPath id="vpc"><rect x={90} y={150} width={720} height={405} rx={28} /></clipPath>
        </defs>
        {mode !== 'cut' && (
          <g opacity={s}>
            <rect x={90} y={150} width={720} height={405} rx={28} fill="url(#vpg)" stroke="rgba(255,255,255,.28)" strokeWidth={2} />
            <g clipPath="url(#vpc)">
              <circle cx={650} cy={250} r={44} fill={C.gold} opacity={0.9} />
              <path d="M90 555 L300 380 L430 480 L560 340 L810 555 Z" fill="rgba(9,13,22,.55)" />
              {mode === 'ms' && <rect x={90 + ((f * 18) % 720)} y={150} width={6} height={405} fill={C.sky} opacity={0.9} />}
            </g>
            {mode === 'play' && (
              <g>
                <circle cx={450} cy={352} r={66} fill="rgba(9,13,22,.55)" stroke="#fff" strokeWidth={4} />
                <path d="M430 318 L486 352 L430 386 Z" fill="#fff" />
                {rip > 0 && <circle cx={450} cy={352} r={66 + rip * 70} fill="none" stroke={C.sky} strokeWidth={5} opacity={Math.max(0, 1 - rip)} />}
                <path transform={`translate(${cx} ${cy})`} d="M0 0 L0 34 L9 26 L16 42 L22 39 L15 24 L26 24 Z" fill="#fff" stroke="#0f172a" strokeWidth={2} />
              </g>
            )}
          </g>
        )}
        {tiles}
      </Svg>
      {mode === 'ms' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center' }}>
          <Glass style={{ padding: '10px 44px', borderRadius: 999 }}>
            <span style={{ fontFamily: MONO, fontSize: 64, fontWeight: 800, color: C.gold }}>0,{pad(ms, 3)} detik</span>
          </Glass>
        </div>
      )}
      {mode === 'cut' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center',
          ...tx(60, C.gold, 800, { fontFamily: MONO }) }}>{fmt(rise(f, 20, 80) * 3000000)} paket</div>
      )}
    </Stage>
  );
};

const VLabel: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const t = pc(f, fps, 18);
  return (
    <Stage>
      <Svg>
        <g transform="translate(90 220)" opacity={s}>
          <rect width={300} height={300} rx={36} fill="rgba(56,189,248,.15)" stroke={C.sky} strokeWidth={5} />
          <path d="M100 0 V300 M200 0 V300 M0 100 H300 M0 200 H300" stroke={C.sky} strokeWidth={2} opacity={0.4} />
        </g>
        <g transform={`translate(${440 + (1 - t) * 90} 255)`} opacity={t}>
          <path d="M0 0 H340 Q370 0 370 30 V200 Q370 230 340 230 H0 Z" fill="rgba(251,191,36,.14)" stroke={C.gold}
            strokeWidth={4} strokeDasharray="14 8" />
          <text x={26} y={62} fontFamily={MONO} fontSize={34} fontWeight={800} fill={C.gold}>Paket #00417</text>
          <text x={26} y={118} fontFamily={FONT} fontSize={34} fill={C.soft}>Alamat tujuan:</text>
          <text x={26} y={168} fontFamily={FONT} fontSize={40} fontWeight={800} fill={C.ink}>server video</text>
        </g>
        <path d="M392 370 H440" stroke={C.gold} strokeWidth={6} strokeLinecap="round" opacity={t} />
      </Svg>
    </Stage>
  );
};

const VEnvelope: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <Pic src={IMG.envelope} cx={450} cy={360} s={1.7} oy={537}
        style={{ opacity: s, transform: `translateY(${Math.sin(f / 22) * 10}px) scale(${0.85 + 0.15 * s})`,
          filter: 'drop-shadow(0 30px 50px rgba(251,191,36,.3))' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: rise(f, 20, 40) }}>
        <Glass style={{ padding: '12px 36px', borderRadius: 999, border: `2px dashed ${C.gold}` }}>
          <span style={tx(40, C.gold, 700)}>Alamat tujuan · digital</span>
        </Glass>
      </div>
    </Stage>
  );
};

const VModem: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const st: number = o.stage || 1;
  const s = pc(f, fps);
  const x0 = st === 1 ? 470 : 40;
  const amp = (st === 1 ? 70 : 120) * rise(f, 10, 40);
  let d = '';
  for (let x = x0; x <= 860; x += 8) {
    d += (x === x0 ? 'M' : 'L') + x + ' ' + (380 + Math.sin((x - x0) / (st === 1 ? 38 : 46) - f / 5) * amp) + ' ';
  }
  const bits: React.ReactNode[] = [];
  if (st === 1) {
    for (let i = 0; i < 9; i++) {
      const x = 290 + ((i * 24 + f * 3) % 216);
      bits.push(
        <text key={i} x={x} y={392} fontFamily={MONO} fontSize={38} fontWeight={800} fill={i % 2 ? C.gold : C.sky}
          opacity={Math.min(1, (506 - x) / 60)}>{rnd(i + Math.floor(f / 9)) > 0.5 ? '1' : '0'}</text>,
      );
    }
  }
  return (
    <Stage>
      <Svg>
        {st === 1 && (
          <g opacity={s}>
            <rect x={50} y={290} width={210} height={180} rx={28} fill="rgba(251,191,36,.1)" stroke={C.gold} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={80 + i * 42} y={266} width={18} height={24} fill={C.gold} />)}
            {[0, 1, 2, 3].map((i) => <rect key={'b' + i} x={80 + i * 42} y={470} width={18} height={24} fill={C.gold} />)}
            <text x={155} y={392} textAnchor="middle" fontFamily={FONT} fontSize={40} fontWeight={800} fill={C.gold}>MODEM</text>
          </g>
        )}
        {bits}
        {st === 2 && <path d={d} fill="none" stroke={C.sky} strokeWidth={4} opacity={0.25} transform="translate(0 40)" />}
        <path d={d} fill="none" stroke={C.sky} strokeWidth={st === 1 ? 7 : 10} strokeLinecap="round"
          strokeDasharray={st === 2 ? '2 20' : undefined} style={{ filter: 'drop-shadow(0 0 14px rgba(56,189,248,.8))' }} />
      </Svg>
    </Stage>
  );
};

const VRadio: VC = () => {
  const { f, fps, dur } = useBeat();
  const t0 = Math.round(dur * 0.42);
  const tIn = pc(f, fps, t0);
  const fl = ((f - t0) % 36) / 36;
  return (
    <Stage>
      <Svg clip>
        {[0, 1, 2, 3].map((k) => {
          const t = (f / 70 + k / 4) % 1;
          return <circle key={k} cx={190} cy={420} r={30 + t * 640} fill="none" stroke={C.sky} strokeWidth={5} opacity={(1 - t) * 0.7} />;
        })}
        {tIn > 0.5 && <circle cx={700} cy={330} r={20 + fl * 140} fill="none" stroke={C.gold} strokeWidth={6} opacity={1 - fl} />}
      </Svg>
      <Pic src={IMG.phone} cx={190} cy={420} s={0.4} style={{ opacity: pc(f, fps), transform: `scale(${0.9 + 0.1 * pc(f, fps)})` }} />
      <Pic src={IMG.tower} cx={700} cy={400} s={0.78} ox={347} oy={520}
        style={{ opacity: tIn, filter: TOWER_FX, transform: `scale(${0.9 + 0.1 * tIn})` }} />
    </Stage>
  );
};

const Road: React.FC<{ w: number; tint?: string; label?: string; pan?: number }> = ({ w, tint, label, pan = 0 }) => {
  const s = w / 1080;
  const h = (w * 2) / 3;
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 32, overflow: 'hidden',
      border: '2px solid rgba(255,255,255,.22)', boxShadow: '0 30px 80px rgba(0,0,0,.5)' }}>
      <Img src={staticFile(IMG.road)} style={{ position: 'absolute', width: 720 * s, height: 1080 * s,
        left: (w - 720 * s) / 2, top: (h - 1080 * s) / 2, transform: `rotate(90deg) scale(1.12) translateY(${pan}px)` }} />
      {tint === 'red' && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(251,113,133,.42), rgba(251,113,133,.15))' }} />}
      {label && (
        <div style={{ position: 'absolute', left: 24, top: 24 }}>
          <Glass style={{ padding: '10px 28px', borderRadius: 999, background: 'rgba(9,13,22,.7)' }}>
            <span style={tx(38, tint === 'red' ? C.red : C.gold, 800)}>{label}</span>
          </Glass>
        </div>
      )}
    </div>
  );
};

const VRoad: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 30, top: 100, opacity: s, transform: `translateY(${(1 - s) * 50}px) scale(${0.94 + 0.06 * s})` }}>
        <Road w={840} tint={o.tint} label={o.label} pan={Math.sin(f / 50) * 28} />
      </div>
    </Stage>
  );
};

const VInOut: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const chip = (x: number, label: string, val: string, col: string, up: boolean) => (
    <div style={{ position: 'absolute', left: x, top: 260 }}>
      <Glass style={{ width: 230, padding: '26px 20px', textAlign: 'center', borderColor: col }}>
        <div style={tx(68, col, 900)}>{up ? '↑' : '↓'}</div>
        <div style={tx(38, C.ink, 700)}>{label}</div>
        <div style={{ fontFamily: MONO, fontSize: 34, color: col, marginTop: 8 }}>{val}</div>
      </Glass>
    </div>
  );
  return (
    <Stage>
      <Pic src={IMG.phone} cx={450} cy={390} s={0.5} style={{ opacity: s }} />
      {chip(30, 'keluar', (f * 0.043 + 0.3).toFixed(1) + ' MB', C.gold, true)}
      {chip(640, 'masuk', (f * 0.31 + 1).toFixed(1) + ' MB', C.sky, false)}
      <Svg>
        {[0, 1, 2].map((i) => {
          const t = (f / 40 + i / 3) % 1;
          return (
            <g key={i}>
              <circle cx={290 - t * 120} cy={380} r={9} fill={C.gold} opacity={1 - t} />
              <circle cx={610 - t * 120} cy={380} r={9} fill={C.sky} opacity={1 - t} />
            </g>
          );
        })}
      </Svg>
    </Stage>
  );
};

const VUnder: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const st: string = o.stage;
  const s = pc(f, fps);
  const ground = 420;
  const down = [[450, 430], [450, 520], [850, 520]];
  const net = [[450, 430], [450, 520], [200, 520], [200, 640], [40, 640]];
  const net2 = [[450, 520], [700, 520], [700, 660], [860, 660]];
  const dots = (pts: number[][], n: number, col: string) =>
    Array.from({ length: n }).map((_, i) => {
      const p = along(pts, f * 0.012 + i / n);
      return <circle key={col + i + pts.length} cx={p[0]} cy={p[1]} r={9} fill={col} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />;
    });
  const showCable = st === 'down' || st === 'net';
  return (
    <Stage>
      <Svg clip>
        <defs>
          <linearGradient id="ugs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(56,189,248,.18)" /><stop offset="1" stopColor="rgba(56,189,248,0)" /></linearGradient>
          <linearGradient id="ugg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(251,191,36,.16)" /><stop offset="1" stopColor="rgba(251,191,36,.02)" /></linearGradient>
        </defs>
        <rect x={0} y={0} width={900} height={ground} fill="url(#ugs)" />
        <rect x={0} y={ground} width={900} height={340} fill="url(#ugg)" />
        <line x1={0} y1={ground} x2={900} y2={ground} stroke="rgba(255,255,255,.4)" strokeWidth={3} />
        {(st === 'air' || st === 'end') &&
          [0, 1, 2, 3].map((k) => {
            const t = (f / 80 + k / 4) % 1;
            return <circle key={k} cx={30} cy={250} r={30 + t * 420} fill="none" stroke={C.sky} strokeWidth={5} opacity={(1 - t) * 0.7} />;
          })}
        {showCable && <polyline points={poly(down)} fill="none" stroke={C.sky} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
        {st === 'net' && <polyline points={poly(net)} fill="none" stroke={C.sky} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
        {st === 'net' && <polyline points={poly(net2)} fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
        {showCable && dots(down, 4, C.gold)}
        {st === 'net' && dots(net, 4, C.gold)}
        {st === 'net' && dots(net2, 4, C.sky)}
        {st === 'end' && <NoSign cx={690} cy={200} r={90} delay={20} />}
      </Svg>
      <Pic src={IMG.tower} cx={450} cy={ground} s={0.58} ox={347} oy={868}
        style={{ opacity: s, filter: TOWER_FX, transform: `scale(${0.92 + 0.08 * s})` }} />
    </Stage>
  );
};

const VHair: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const t2 = pc(f, fps, 18);
  const wav = (y0: number, ph: number) => {
    let d = '';
    for (let x = 30; x <= 870; x += 10) d += (x === 30 ? 'M' : 'L') + x + ' ' + (y0 + Math.sin(x / 70 + ph + f / 40) * 16) + ' ';
    return d;
  };
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <path d={wav(230, 0)} stroke="#d6c7b2" strokeWidth={26} fill="none" strokeLinecap="round" />
          <text x={30} y={170} fontFamily={FONT} fontSize={44} fontWeight={700} fill={C.ink}>Rambut manusia</text>
        </g>
        <text x={450} y={392} textAnchor="middle" fontFamily={FONT} fontSize={100} fontWeight={900} fill={C.gold} opacity={t2}>≈</text>
        <g opacity={t2}>
          <path d={wav(540, 1)} stroke={C.sky} strokeWidth={26} fill="none" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 16px rgba(56,189,248,.8))' }} />
          <path d={wav(540, 1)} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
          <text x={30} y={620} fontFamily={FONT} fontSize={44} fontWeight={700} fill={C.ink}>Serat kaca (kabel optik)</text>
        </g>
      </Svg>
    </Stage>
  );
};

const VPulses: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const laser = o.mode === 'laser';
  let d = '';
  for (let x = 130; x <= 420; x += 6) d += (x === 130 ? 'M' : 'L') + x + ' ' + (170 + Math.sin(x / 22 - f / 4) * 38) + ' ';
  return (
    <Stage>
      <Svg>
        <rect x={20} y={320} width={860} height={120} rx={60} fill="rgba(56,189,248,.07)" stroke={C.sky} strokeWidth={4} opacity={s} />
        <line x1={50} y1={380} x2={850} y2={380} stroke="rgba(255,255,255,.2)" strokeWidth={2} />
        {!laser && (
          <g>
            <path d={d} fill="none" stroke={C.sky} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
            <NoSign cx={275} cy={170} r={100} delay={20} />
            <text x={450} y={520} textAnchor="middle" fontFamily={FONT} fontSize={42} fill={C.soft}>kabel kaca</text>
          </g>
        )}
        {laser && (
          <g>
            {Array.from({ length: 12 }).map((_, i) => {
              const x = (f * 9 + i * 80) % 900;
              const on = (i + Math.floor(f / 4)) % 3 !== 0;
              return on ? <rect key={i} x={x - 20} y={366} width={40} height={28} rx={8} fill={i % 2 ? C.gold : C.sky}
                style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,.9))' }} /> : null;
            })}
            <circle cx={380} cy={560} r={30} fill={Math.floor(f / 4) % 2 ? C.gold : 'rgba(255,255,255,.12)'} />
            <text x={430} y={574} fontFamily={FONT} fontSize={44} fontWeight={700} fill={C.ink}>menyala… mati…</text>
          </g>
        )}
      </Svg>
    </Stage>
  );
};

const VSatellite: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const beam = (x: number) => (
    <line x1={x} y1={560} x2={450} y2={190} stroke={C.sky} strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-f * 2} opacity={0.7} />
  );
  return (
    <Stage>
      <Svg>
        {beam(140)}{beam(760)}
        <g transform={`translate(450 ${160 + Math.sin(f / 30) * 8}) rotate(-18)`} opacity={s}>
          <rect x={-40} y={-30} width={80} height={60} rx={12} fill="rgba(255,255,255,.12)" stroke={C.ink} strokeWidth={4} />
          <rect x={-170} y={-18} width={100} height={36} fill="rgba(56,189,248,.25)" stroke={C.sky} strokeWidth={3} />
          <rect x={70} y={-18} width={100} height={36} fill="rgba(56,189,248,.25)" stroke={C.sky} strokeWidth={3} />
          <path d="M-120 -18 V18 M-95 -18 V18 M95 -18 V18 M120 -18 V18" stroke={C.sky} strokeWidth={2} />
          <path d="M0 30 V52 M-22 62 Q0 40 22 62" fill="none" stroke={C.ink} strokeWidth={4} />
        </g>
        {[140, 760].map((x) => <path key={x} d={`M${x} 560 L${x - 34} 660 H${x + 34} Z`} fill="rgba(251,191,36,.2)" stroke={C.gold} strokeWidth={4} />)}
        <text x={450} y={470} textAnchor="middle" fontFamily={FONT} fontSize={230} fontWeight={900} fill={C.gold}
          opacity={0.35 + 0.25 * Math.sin(f / 10)}>?</text>
      </Svg>
    </Stage>
  );
};

const VRing99: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const k = rise(f, 10, 70);
  const circ = 2 * Math.PI * 230;
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <circle cx={450} cy={380} r={230} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={70} />
          <circle cx={450} cy={380} r={230} fill="none" stroke={C.gold} strokeWidth={70} strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={circ * (1 - 0.99 * k)} transform="rotate(-90 450 380)"
            style={{ filter: 'drop-shadow(0 0 20px rgba(251,191,36,.6))' }} />
          <text x={450} y={430} textAnchor="middle" fontFamily={FONT} fontSize={170} fontWeight={900} fill={C.gold}>
            {Math.round(99 * k)}%
          </text>
        </g>
      </Svg>
    </Stage>
  );
};

const VOcean: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const mode: string = o.mode;
  const seaY = (x: number) => 640 + 38 * Math.sin(x / 130) + 22 * Math.sin(x / 53 + 1);
  let bed = '';
  let cab = '';
  let surf = '';
  for (let x = 0; x <= 900; x += 10) {
    bed += (x === 0 ? 'M' : 'L') + x + ' ' + seaY(x) + ' ';
    cab += (x === 0 ? 'M' : 'L') + x + ' ' + (seaY(x) - 14) + ' ';
    surf += (x === 0 ? 'M' : 'L') + x + ' ' + (130 + Math.sin(x / 60 + f / 12) * 10) + ' ';
  }
  return (
    <Stage>
      <Svg clip>
        <defs>
          <linearGradient id="oc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(56,189,248,.32)" /><stop offset="1" stopColor="rgba(56,189,248,.02)" /></linearGradient>
        </defs>
        <rect x={0} y={130} width={900} height={560} fill="url(#oc)" opacity={s} />
        <path d={surf} fill="none" stroke={C.sky} strokeWidth={5} opacity={0.8} />
        <path d={bed + 'L900 760 L0 760 Z'} fill="#0f1a2b" stroke="rgba(255,255,255,.18)" strokeWidth={2} />
        <path d={cab} fill="none" stroke={C.sky} strokeWidth={8} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 12px rgba(56,189,248,.9))' }} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = (f * 7 + i * 150) % 900;
          return <circle key={i} cx={x} cy={seaY(x) - 14} r={9} fill={C.gold} style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,.9))' }} />;
        })}
        {mode === 'ship' && (
          <g transform={`translate(${200 + f * 1.6} ${112 + Math.sin(f / 12) * 6})`}>
            <path d="M-80 0 H80 L56 34 H-56 Z" fill="rgba(255,255,255,.85)" />
            <rect x={-30} y={-34} width={60} height={34} fill="rgba(255,255,255,.7)" />
            <rect x={-8} y={-62} width={16} height={28} fill={C.gold} />
          </g>
        )}
        {mode === 'labels' && (
          <g fontFamily={FONT} fontSize={40} fontWeight={800}>
            <line x1={70} y1={seaY(70) - 20} x2={70} y2={300} stroke={C.gold} strokeWidth={3} />
            <text x={30} y={280} fill={C.gold}>Jakarta</text>
            <line x1={820} y1={seaY(820) - 20} x2={820} y2={300} stroke={C.sky} strokeWidth={3} />
            <text x={520} y={280} fill={C.sky}>Singapura · Amerika</text>
          </g>
        )}
      </Svg>
    </Stage>
  );
};

const VRoute: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const a = qpts([130, 560], [170, 300], [430, 230]);
  const b = qpts([430, 230], [700, 170], [780, 420]);
  const node = (x: number, y: number, name: string, col: string, dx: number) => (
    <g>
      <circle cx={x} cy={y} r={26} fill={col} opacity={0.25} />
      <circle cx={x} cy={y} r={12} fill={col} />
      <text x={x + dx} y={y + 66} textAnchor="middle" fontFamily={FONT} fontSize={42} fontWeight={800} fill={C.ink}>{name}</text>
    </g>
  );
  const dot = (pts: number[][], i: number, col: string) => {
    const p = along(pts, f * 0.01 + i / 3);
    return <circle key={col + i} cx={p[0]} cy={p[1]} r={9} fill={col} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />;
  };
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <polyline points={poly(a)} fill="none" stroke={C.sky} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
          <polyline points={poly(b)} fill="none" stroke={C.sky} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
          {[0, 1, 2].map((i) => dot(a, i, C.gold))}
          {[0, 1, 2].map((i) => dot(b, i, C.gold))}
          {node(130, 560, 'Jakarta', C.gold, 0)}
          {node(430, 230, 'Singapura', C.sky, 0)}
          {node(780, 420, 'Amerika', C.sky, -10)}
        </g>
      </Svg>
    </Stage>
  );
};

const VSpeed: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const dx = (f * 30) % 1000;
  return (
    <Stage>
      <Svg clip>
        {Array.from({ length: 9 }).map((_, i) => {
          const x = ((f * (30 + i * 4) + i * 211) % 1300) - 300;
          return <rect key={i} x={x} y={120 + i * 66} width={160 + rnd(i) * 160} height={5} rx={3}
            fill={i % 2 ? C.gold : C.sky} opacity={0.55} />;
        })}
        <rect x={20} y={340} width={860} height={90} rx={45} fill="rgba(56,189,248,.08)" stroke={C.sky} strokeWidth={4} opacity={s} />
        <rect x={dx - 260} y={376} width={260} height={18} rx={9} fill={C.gold} opacity={0.35} />
        <circle cx={dx} cy={385} r={22} fill="#fff" style={{ filter: 'drop-shadow(0 0 20px rgba(251,191,36,1))' }} />
      </Svg>
    </Stage>
  );
};

const VGlobe: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const ang = interpolate(p, [0.04, 0.96], [0, 5 * Math.PI * 2], CL);
  const loops = Math.min(5, Math.floor(ang / (Math.PI * 2) + 0.02));
  const R = 290;
  return (
    <Stage>
      <Svg>
        <defs>
          <radialGradient id="gl" cx="0.35" cy="0.35" r="0.8"><stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#0b3a66" /></radialGradient>
        </defs>
        <circle cx={450} cy={380} r={R} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={3} strokeDasharray="6 12" />
        <g opacity={s}>
          <circle cx={450} cy={380} r={180} fill="url(#gl)" />
          <ellipse cx={450} cy={380} rx={70} ry={180} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} />
          <ellipse cx={450} cy={380} rx={140} ry={180} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth={2} />
          <path d="M270 380 H630 M290 300 H610 M290 460 H610" stroke="rgba(255,255,255,.2)" strokeWidth={2} />
          <path d="M370 300 q30 -40 80 -20 q40 30 10 70 q-40 30 -80 0 z M470 400 q50 -20 80 20 q10 50 -40 60 q-50 -10 -40 -80 z" fill="rgba(52,211,153,.55)" />
          <text x={450} y={425} textAnchor="middle" fontFamily={FONT} fontSize={150} fontWeight={900} fill="#fff"
            style={{ filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.6))' }}>{loops}×</text>
        </g>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const a = ang - Math.PI / 2 - k * 0.1;
          return <circle key={k} cx={450 + R * Math.cos(a)} cy={380 + R * Math.sin(a)} r={16 - k * 2} fill={C.gold} opacity={1 - k * 0.14}
            style={{ filter: 'drop-shadow(0 0 10px rgba(251,191,36,.9))' }} />;
        })}
      </Svg>
    </Stage>
  );
};

const VHazard: VC = ({ o }) => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const kind: string = o.kind;
  const hit = kind === 'anchor' ? p > 0.6 : kind === 'shark' ? p > 0.55 : false;
  const flash = hit ? Math.abs(Math.sin(f / 2)) : 0;
  const ay = interpolate(p, [0.05, 0.6], [-330, 290], { ...CL, easing: Easing.in(Easing.quad) });
  const sx = interpolate(p, [0.05, 0.55], [-250, 300], { ...CL, easing: EASE });
  return (
    <Stage>
      <Svg clip>
        <path d="M0 610 Q225 580 450 610 T900 610" fill="none" stroke={hit ? C.red : C.sky} strokeWidth={10} strokeLinecap="round"
          opacity={hit ? 0.4 + 0.6 * flash : 1} style={{ filter: 'drop-shadow(0 0 12px rgba(56,189,248,.8))' }} />
        <rect x={0} y={640} width={900} height={120} fill="rgba(251,191,36,.07)" />
        {kind === 'cloud' && (
          <g opacity={s}>
            <g fill="rgba(148,163,184,.65)" transform={`translate(0 ${Math.sin(f / 25) * 8})`}>
              <circle cx={330} cy={250} r={80} /><circle cx={440} cy={200} r={100} /><circle cx={560} cy={250} r={80} />
              <rect x={330} y={250} width={230} height={80} />
            </g>
            {Array.from({ length: 10 }).map((_, i) => {
              const y = 340 + ((f * 9 + i * 53) % 230);
              return <line key={i} x1={300 + i * 32} y1={y} x2={290 + i * 32} y2={y + 30} stroke={C.sky} strokeWidth={5} strokeLinecap="round" opacity={0.7} />;
            })}
            <NoSign cx={450} cy={300} r={230} delay={28} />
          </g>
        )}
        {kind === 'anchor' && (
          <g transform={`translate(450 ${ay}) rotate(${Math.sin(f / 14) * 6 * (1 - Math.min(1, Math.max(0, (p - 0.5) * 8)))})`}
            stroke="#e2e8f0" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx={0} cy={0} r={34} />
            <path d="M0 34 V300 M-64 90 H64 M-135 220 Q-120 320 0 320 Q120 320 135 220" />
            <path d="M-170 240 L-135 195 L-100 240 M100 240 L135 195 L170 240" />
          </g>
        )}
        {kind === 'shark' && (
          <g transform={`translate(${sx} ${560})`} opacity={s}>
            <path d="M-80 20 L-150 -40 L-130 20 L-150 80 Z" fill="#64748b" />
            <path d="M-80 20 Q60 -60 220 -10 Q270 0 290 30 Q250 60 190 60 Q60 90 -80 20 Z" fill="#64748b" />
            <path d="M-20 40 Q100 80 190 56 Q250 56 285 32 Q250 60 190 60 Q60 90 -20 40 Z" fill="#e2e8f0" />
            <path d="M60 -30 L100 -105 L135 -22 Z" fill="#475569" />
            <circle cx={232} cy={12} r={8} fill="#fff" /><circle cx={234} cy={12} r={4} fill="#0f172a" />
            <path d="M245 38 Q265 42 284 34" stroke="#0f172a" strokeWidth={4} fill="none" />
          </g>
        )}
        {hit && (
          <g transform="translate(450 610)" opacity={flash}>
            {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 1.05) * 70} y2={-Math.abs(Math.sin(i * 1.05)) * 70 - 10}
              stroke={C.gold} strokeWidth={6} strokeLinecap="round" />)}
          </g>
        )}
      </Svg>
    </Stage>
  );
};

const VServerFlow: VC = ({ o }) => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const inn = o.mode === 'in';
  const t = interpolate(p, [0.1, 0.6], [0, 1], { ...CL, easing: EASE });
  const up = interpolate(p, [0.55, 0.95], [0, 1], { ...CL, easing: EASE });
  return (
    <Stage>
      <Svg>
        <line x1={150} y1={380} x2={560} y2={380} stroke={C.sky} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.7} />
        <Rack x={580} y={250} w={280} f={f} on={s} />
        {inn ? (
          <g>
            <g transform={`translate(${150 + t * 400} 380)`}>
              <rect x={-26} y={-20} width={52} height={40} rx={8} fill={C.gold} />
              <path d="M-26 -20 L0 4 L26 -20" fill="none" stroke="#7c5a06" strokeWidth={3} />
            </g>
            <g transform={`translate(${720} ${230 - up * 120})`} opacity={up}>
              <rect x={-70} y={-48} width={140} height={90} rx={14} fill="rgba(56,189,248,.25)" stroke={C.sky} strokeWidth={4} />
              <path d="M-14 -22 L24 -3 L-14 16 Z" fill="#fff" />
            </g>
          </g>
        ) : (
          <g transform={`translate(${720 - t * 520} 380)`}>
            <rect x={-60} y={-40} width={120} height={80} rx={14} fill="rgba(56,189,248,.3)" stroke={C.sky} strokeWidth={4}
              style={{ filter: 'drop-shadow(0 0 16px rgba(56,189,248,.9))' }} />
            <path d="M-12 -20 L22 0 L-12 20 Z" fill="#fff" />
          </g>
        )}
      </Svg>
      <Pic src={IMG.phone} cx={120} cy={390} s={0.36} style={{ opacity: s, filter: !inn && p > 0.6 ? 'drop-shadow(0 0 30px rgba(251,191,36,.9))' : undefined }} />
    </Stage>
  );
};

const VStopwatch: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const ang = interpolate(p, [0.1, 0.45], [0, 36], { ...CL, easing: EASE });
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <rect x={420} y={86} width={60} height={34} rx={8} fill={C.gold} />
          <circle cx={450} cy={380} r={250} fill="rgba(255,255,255,.05)" stroke={C.gold} strokeWidth={10} />
          {Array.from({ length: 60 }).map((_, i) => {
            const a = (i * 6 - 90) * (Math.PI / 180);
            const l = i % 5 === 0 ? 30 : 14;
            return <line key={i} x1={450 + Math.cos(a) * 224} y1={380 + Math.sin(a) * 224} x2={450 + Math.cos(a) * (224 - l)} y2={380 + Math.sin(a) * (224 - l)}
              stroke="rgba(255,255,255,.6)" strokeWidth={i % 5 === 0 ? 5 : 2} />;
          })}
          <g transform={`rotate(${ang} 450 380)`}>
            <line x1={450} y1={380} x2={450} y2={190} stroke={C.sky} strokeWidth={10} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px rgba(56,189,248,.9))' }} />
          </g>
          <circle cx={450} cy={380} r={16} fill={C.gold} />
        </g>
      </Svg>
    </Stage>
  );
};

const VTag: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <div style={{ position: 'absolute', inset: 0, opacity: s, transform: `rotate(${-6 + Math.sin(f / 30) * 1.5}deg) scale(${0.85 + 0.15 * s})` }}>
        <Svg>
          <path d="M120 170 H600 L830 380 L600 590 H120 Q90 590 90 560 V200 Q90 170 120 170 Z"
            fill="rgba(251,191,36,.10)" stroke={C.gold} strokeWidth={6} />
          <circle cx={170} cy={380} r={24} fill={C.bg} stroke={C.gold} strokeWidth={5} />
        </Svg>
        {o.icon && o.icon !== 'none' && (
          <div style={{ position: 'absolute', left: 230, top: 270 }}><Icon k={o.icon} size={200} color={C.sky} sw={3} /></div>
        )}
        <div style={{ position: 'absolute', left: o.icon && o.icon !== 'none' ? 450 : 230, top: 290, width: 360 }}>
          <div style={tx(o.head && o.head.length > 6 ? 70 : 96, C.gold, 900, { lineHeight: 1 })}>{o.head}</div>
          <div style={tx(40, C.soft, 600, { marginTop: 14 })}>{o.sub}</div>
        </div>
      </div>
    </Stage>
  );
};

const VToll: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const arm = interpolate(p, [0.3, 0.6], [0, -62], { ...CL, easing: EASE });
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <rect x={230} y={80} width={440} height={140} rx={24} fill="rgba(56,189,248,.18)" stroke={C.sky} strokeWidth={5} />
          <text x={450} y={175} textAnchor="middle" fontFamily={FONT} fontSize={78} fontWeight={900} fill={C.ink}>JALAN TOL</text>
          <path d="M300 220 V560 M600 220 V560" stroke="rgba(255,255,255,.35)" strokeWidth={6} />
          <rect x={90} y={330} width={190} height={250} rx={22} fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.4)" strokeWidth={3} />
          <rect x={120} y={365} width={130} height={70} rx={10} fill="rgba(251,191,36,.2)" stroke={C.gold} strokeWidth={3} />
          <g transform={`translate(280 460) rotate(${arm})`}>
            <rect x={0} y={-12} width={470} height={24} rx={12} fill={C.gold} />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 90} y={-12} width={40} height={24} fill="#fff" opacity={0.75} />)}
          </g>
          <rect x={0} y={620} width={900} height={110} fill="rgba(255,255,255,.07)" />
          <path d="M0 675 H900" stroke="#fff" strokeWidth={6} strokeDasharray="50 40" strokeDashoffset={-f * 6} opacity={0.7} />
        </g>
      </Svg>
    </Stage>
  );
};

const VCosts: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const items: string[][] = o.items;
  const tot = pc(f, fps, 100);
  return (
    <Stage>
      {items.map((it, i) => {
        const s = pc(f, fps, i * 18);
        return (
          <div key={it[1]} style={{ position: 'absolute', left: 40, top: 100 + i * 190, width: 820, opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
            <Glass style={{ height: 160, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px' }}>
              <Icon k={it[0]} size={100} color={i % 2 ? C.gold : C.sky} />
              <span style={tx(46, C.ink, 700)}>{it[1]}</span>
            </Glass>
          </div>
        );
      })}
      {o.total && (
        <div style={{ position: 'absolute', left: 40, top: 500, width: 820, opacity: tot, transform: `scale(${0.9 + 0.1 * tot})` }}>
          <Glass style={{ padding: '30px 40px', textAlign: 'center', border: `2px solid ${C.gold}` }}>
            <span style={tx(88, C.gold, 900)}>Rp triliunan</span>
          </Glass>
        </div>
      )}
    </Stage>
  );
};

const SimCard: React.FC<{ x: number; y: number; k: number; op?: number; id?: boolean }> = ({ x, y, k, op = 1, id }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={op}>
    <path d="M0 0 H150 L220 70 V260 Q220 280 200 280 H20 Q0 280 0 260 V20 Q0 0 20 0 Z" fill="rgba(251,191,36,.12)" stroke={C.gold} strokeWidth={5} />
    <rect x={60} y={90} width={100} height={90} rx={12} fill="rgba(251,191,36,.3)" stroke={C.gold} strokeWidth={3} />
    <path d="M60 120 H160 M60 150 H160 M110 90 V180" stroke={C.gold} strokeWidth={2} />
    {id && <text x={110} y={240} textAnchor="middle" fontFamily={MONO} fontSize={34} fontWeight={800} fill={C.ink}>ID</text>}
  </g>
);

const VSim: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const mode: string = o.mode;
  const s = pc(f, fps);
  const stamp = pc(f, fps, 20);
  return (
    <Stage>
      <Svg>
        {mode === 'tank' && (
          <g>
            <SimCard x={60} y={230} k={1} op={s} />
            <text x={400} y={400} textAnchor="middle" fontFamily={FONT} fontSize={110} fontWeight={900} fill={C.gold} opacity={s}>≈</text>
            <g opacity={pc(f, fps, 14)}>
              <rect x={490} y={170} width={340} height={400} rx={60} fill="rgba(56,189,248,.06)" stroke={C.sky} strokeWidth={6} />
              <rect x={500} y={300 - Math.sin(f / 20) * 6} width={320} height={260} rx={52} fill="rgba(56,189,248,.35)" />
              <text x={660} y={440} textAnchor="middle" fontFamily={FONT} fontSize={64} fontWeight={800} fill={C.ink}>kuota?</text>
            </g>
          </g>
        )}
        {mode === 'empty' && (
          <g>
            <SimCard x={230} y={190} k={1.5} op={s} />
            <g transform={`translate(450 400) rotate(-14) scale(${2 - stamp})`} opacity={stamp}>
              <rect x={-190} y={-62} width={380} height={124} rx={18} fill="rgba(9,13,22,.6)" stroke={C.red} strokeWidth={10} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={92} fontWeight={900} fill={C.red}>KOSONG</text>
            </g>
          </g>
        )}
        {mode === 'id' && (
          <g>
            <SimCard x={50} y={230} k={1.1} op={s} id />
            <path d="M310 400 H500" stroke={C.sky} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={s} />
          </g>
        )}
      </Svg>
      {mode === 'id' && <Pic src={IMG.tower} cx={690} cy={400} s={0.7} ox={347} oy={520} style={{ opacity: pc(f, fps, 12), filter: TOWER_FX }} />}
    </Stage>
  );
};

const VBubble: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const a = pc(f, fps);
  const b = pc(f, fps, o.delay || 0);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 40, top: 230, opacity: a }}>
        <Glass style={{ width: 120, height: 120, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: C.gold }}>
          <span style={tx(40, C.gold, 800, { fontFamily: MONO })}>SIM</span>
        </Glass>
      </div>
      <div style={{ position: 'absolute', left: 190, top: 170, width: 650, opacity: b, transform: `scale(${0.8 + 0.2 * b})`, transformOrigin: 'left center' }}>
        <Glass style={{ padding: '46px 50px', borderRadius: 44, borderColor: C.sky }}>
          <span style={tx(68, C.ink, 800, { lineHeight: 1.15 })}>“Halo, ini nomor milik Budi.”</span>
        </Glass>
      </div>
    </Stage>
  );
};

const VRack: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const k = o.mini ? 0.85 : 1.1;
  return (
    <Stage>
      <Svg>
        <g transform={`translate(${450 - 140 * k} ${210}) scale(${k})`}>
          <Rack x={0} y={0} w={280} f={f} on={s} />
        </g>
        <text x={450} y={150} textAnchor="middle" fontFamily={MONO} fontSize={o.mini ? 44 : 52} fontWeight={800} fill={C.gold} opacity={s}>
          {o.mini ? 'SERVER OPERATOR' : 'GATEWAY SERVER'}
        </text>
        {Array.from({ length: 6 }).map((_, i) => (
          <text key={i} x={80 + i * 140} y={590 + ((f * 3 + i * 40) % 120)} fontFamily={MONO} fontSize={34} fill={i % 2 ? C.sky : C.gold}
            opacity={0.5}>{rnd(i + Math.floor(f / 6)) > 0.5 ? '1010' : '0110'}</text>
        ))}
      </Svg>
    </Stage>
  );
};

const VMeter: VC = ({ o }) => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const mode: string = o.mode;
  const bytes = mode === 'bytes' || mode === 'limit';
  const closed = mode === 'limit' && p > 0.6;
  const gate = mode === 'limit' ? interpolate(p, [0.5, 0.65], [0, 1], CL) : 0;
  const val = bytes ? fmt(f * 1234567 + 1000000) : (f * 0.37).toFixed(1);
  return (
    <Stage>
      <Svg>
        {mode === 'house' && <path d="M100 330 L450 80 L800 330 V640 H100 Z" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.25)" strokeWidth={3} />}
        <rect x={0} y={310} width={900} height={64} fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" strokeWidth={2} />
        {!closed && [0, 1, 2, 3, 4, 5].map((i) => {
          const x = ((f * 7 + i * 150) % 900);
          return bytes
            ? <rect key={i} x={x - 14} y={330} width={28} height={24} rx={6} fill={C.gold} opacity={0.9} />
            : <circle key={i} cx={x} cy={342} r={13} fill={C.sky} />;
        })}
        {mode === 'limit' && <rect x={420} y={300 + (1 - gate) * -70} width={60} height={84} rx={10} fill={C.red} opacity={0.2 + 0.8 * gate} />}
        <g opacity={s}>
          <circle cx={450} cy={342} r={190} fill="rgba(9,13,22,.88)" stroke={C.gold} strokeWidth={8} />
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i * 9 - 90) * (Math.PI / 180);
            return <line key={i} x1={450 + Math.cos(a) * 172} y1={342 + Math.sin(a) * 172} x2={450 + Math.cos(a) * (172 - (i % 5 === 0 ? 22 : 10))}
              y2={342 + Math.sin(a) * (172 - (i % 5 === 0 ? 22 : 10))} stroke="rgba(255,255,255,.55)" strokeWidth={i % 5 === 0 ? 4 : 2} />;
          })}
          <g transform={`rotate(${(f * 3.2) % 360} 450 342)`}>
            <line x1={450} y1={342} x2={450} y2={190} stroke={C.sky} strokeWidth={8} strokeLinecap="round" />
          </g>
          <circle cx={450} cy={342} r={14} fill={C.gold} />
          <rect x={300} y={400} width={300} height={58} rx={12} fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.3)" strokeWidth={2} />
          <text x={450} y={443} textAnchor="middle" fontFamily={MONO} fontSize={36} fontWeight={800} fill={C.gold}>{val}</text>
          <text x={450} y={262} textAnchor="middle" fontFamily={FONT} fontSize={38} fontWeight={800} fill={C.ink}>{bytes ? 'BYTE' : 'PDAM'}</text>
        </g>
        {mode === 'limit' && (
          <g>
            <rect x={110} y={600} width={680} height={36} rx={18} fill="rgba(255,255,255,.12)" />
            <rect x={110} y={600} width={680 * rise(f, 6, 60)} height={36} rx={18} fill={closed ? C.red : C.sky} />
            <text x={450} y={684} textAnchor="middle" fontFamily={MONO} fontSize={40} fontWeight={800} fill={closed ? C.red : C.ink}>
              {closed ? 'AKSES DITUTUP' : '10 GB / 10 GB'}
            </text>
          </g>
        )}
      </Svg>
    </Stage>
  );
};

const VSpectrum: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const cols = [C.sky, C.gold, C.violet, C.green];
  const auction = o.mode === 'auction';
  const swing = -40 + 40 * Math.abs(Math.sin(f / 9));
  return (
    <Stage>
      <Svg>
        {cols.map((c, i) => {
          let d = '';
          for (let x = 0; x <= 190; x += 6) d += (x === 0 ? 'M' : 'L') + (40 + i * 205 + x) + ' ' + (470 + Math.sin(x / (10 + i * 5) - f / 5) * 44) + ' ';
          return (
            <g key={i} opacity={pc(f, fps, i * 8)}>
              <path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
              <rect x={40 + i * 205} y={540} width={190} height={44} rx={10} fill={c} opacity={0.85} />
              <text x={135 + i * 205} y={634} textAnchor="middle" fontFamily={FONT} fontSize={34} fontWeight={700} fill={C.ink}>Operator {'ABCD'[i]}</text>
            </g>
          );
        })}
        {auction && (
          <g transform={`translate(450 230) rotate(${swing})`} opacity={s}>
            <rect x={-14} y={0} width={28} height={230} rx={12} fill="#b45309" transform="translate(0 -20)" />
            <rect x={-95} y={-90} width={190} height={84} rx={20} fill={C.gold} />
          </g>
        )}
        {!auction && (
          <text x={450} y={200} textAnchor="middle" fontFamily={FONT} fontSize={56} fontWeight={800} fill={C.ink} opacity={s}>Spektrum frekuensi radio</text>
        )}
      </Svg>
    </Stage>
  );
};

const VLanes: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const wave = (y: number, k: number, ph: number, col: string, amp: number) => {
    let d = '';
    for (let x = 40; x <= 860; x += 8) d += (x === 40 ? 'M' : 'L') + x + ' ' + (y + Math.sin(x / k - f / 5 + ph) * amp) + ' ';
    return <path d={d} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />;
  };
  const b = rise(p * 100, 35, 60);
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          {wave(190, 30, 0, C.sky, 56)}{wave(190, 30, 0.6, C.gold, 56)}
          {[160, 330, 520, 700].map((x, i) => <circle key={i} cx={x} cy={190 + Math.sin(f / 4 + i) * 6} r={14 + Math.abs(Math.sin(f / 5 + i)) * 10} fill={C.red} opacity={0.75} />)}
          <text x={450} y={90} textAnchor="middle" fontFamily={FONT} fontSize={46} fontWeight={800} fill={C.red}>Bertabrakan</text>
        </g>
        <g opacity={b}>
          {wave(420, 30, 0, C.sky, 30)}{wave(520, 18, 0, C.gold, 30)}{wave(620, 40, 0, C.green, 30)}
          <text x={450} y={350} textAnchor="middle" fontFamily={FONT} fontSize={46} fontWeight={800} fill={C.green}>Satu operator, satu jalur</text>
        </g>
      </Svg>
    </Stage>
  );
};

const VTiers: VC = () => {
  const { f, fps, p } = useBeat();
  const rows: string[][] = [['wave', 'Kuota utama'], ['moon', 'Kuota malam'], ['play', 'Kuota aplikasi']];
  const cols = [C.sky, C.gold, C.violet];
  return (
    <Stage>
      {rows.map((r, i) => {
        const s = p >= i * 0.28 ? pc(f, fps, Math.round(i * 0.28 * 150)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 40, top: 70 + i * 220, width: 820, opacity: s, transform: `translateX(${(1 - s) * 90}px)` }}>
            <Glass style={{ height: 180, display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px', borderColor: cols[i] }}>
              <Icon k={r[0]} size={104} color={cols[i]} />
              <span style={tx(60, C.ink, 800)}>{r[1]}</span>
            </Glass>
          </div>
        );
      })}
    </Stage>
  );
};

const VClock: VC = ({ o }) => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const peak = o.h === 19;
  const hr = peak ? 7 + 3 * p : 2;
  const pt = (deg: number, r: number) => {
    const a = (deg - 90) * (Math.PI / 180);
    return [450 + Math.cos(a) * r, 230 + Math.sin(a) * r];
  };
  const a0 = pt(210, 170);
  const a1 = pt(300, 170);
  const load = (h: number) => 0.16 + 0.84 * Math.exp(-Math.pow(h - 20.5, 2) / 9.7) + 0.25 * Math.exp(-Math.pow(h - 12, 2) / 18);
  return (
    <Stage>
      <Svg>
        <g opacity={s}>
          <circle cx={450} cy={230} r={190} fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.35)" strokeWidth={6} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = pt(i * 30, 168);
            const b = pt(i * 30, 150);
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(255,255,255,.6)" strokeWidth={4} />;
          })}
          {peak && <path d={`M${a0[0]} ${a0[1]} A170 170 0 0 1 ${a1[0]} ${a1[1]}`} fill="none" stroke={C.gold} strokeWidth={22} strokeLinecap="round" opacity={0.85} />}
          <g transform={`rotate(${hr * 30} 450 230)`}>
            <line x1={450} y1={230} x2={450} y2={110} stroke={C.sky} strokeWidth={12} strokeLinecap="round" />
          </g>
          <circle cx={450} cy={230} r={14} fill={C.gold} />
          {!peak && <path d="M610 60 A34 34 0 1 0 640 108 A28 28 0 0 1 610 60 Z" fill={C.gold} opacity={0.9} />}
        </g>
        <text x={450} y={500} textAnchor="middle" fontFamily={MONO} fontSize={60} fontWeight={800} fill={peak ? C.gold : C.sky}>
          {peak ? '19.00 – 22.00' : '02.00'}
        </text>
        {Array.from({ length: 24 }).map((_, h) => {
          const hot = peak ? h >= 19 && h <= 21 : h === 2;
          const hh = 150 * load(h) * rise(f, h, h + 25);
          return <rect key={h} x={64 + h * 33} y={720 - hh} width={22} height={hh} rx={5} fill={hot ? (peak ? C.red : C.green) : C.sky} opacity={hot ? 1 : 0.4} />;
        })}
        <text x={450} y={752} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={C.mute}>beban jaringan sepanjang hari</text>
      </Svg>
    </Stage>
  );
};

const VEmptyRoad: VC = () => {
  const { f, fps, p } = useBeat();
  const s = pc(f, fps);
  const x = interpolate(p, [0, 1], [-220, 900], CL);
  return (
    <Stage>
      <Svg clip>
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={40 + rnd(i) * 820} cy={30 + rnd(i + 20) * 280} r={2 + rnd(i + 5) * 3} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 14 + i))} />
        ))}
        <path d="M700 60 A46 46 0 1 0 744 120 A38 38 0 0 1 700 60 Z" fill={C.gold} opacity={s} />
        <rect x={0} y={400} width={900} height={190} fill="#1e293b" />
        <rect x={0} y={400} width={900} height={6} fill="rgba(255,255,255,.4)" />
        <rect x={0} y={584} width={900} height={6} fill="rgba(255,255,255,.4)" />
        <path d="M0 495 H900" stroke="#fff" strokeWidth={8} strokeDasharray="60 44" strokeDashoffset={-f * 5} opacity={0.8} />
        <g transform={`translate(${x} 440)`}>
          <ellipse cx={80} cy={96} rx={90} ry={10} fill="rgba(0,0,0,.4)" />
          <rect x={0} y={34} width={160} height={50} rx={16} fill={C.gold} />
          <path d="M34 34 L56 6 H110 L132 34 Z" fill="#fde68a" />
          <circle cx={36} cy={86} r={17} fill="#0f172a" stroke="#fff" strokeWidth={3} />
          <circle cx={126} cy={86} r={17} fill="#0f172a" stroke="#fff" strokeWidth={3} />
          <path d="M160 52 L330 20 L330 90 Z" fill="rgba(251,191,36,.25)" />
        </g>
      </Svg>
    </Stage>
  );
};

const VApps: VC = () => {
  const { f, fps } = useBeat();
  const apps: string[][] = [['play', 'YouTube'], ['note', 'TikTok']];
  const s0 = pc(f, fps, 24);
  return (
    <Stage>
      {apps.map((a, i) => {
        const s = pc(f, fps, i * 14);
        return (
          <div key={a[1]} style={{ position: 'absolute', left: 60 + i * 400, top: 190, width: 340, opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
            <Glass style={{ height: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, borderColor: i ? C.gold : C.sky }}>
              <Icon k={a[0]} size={170} color={i ? C.gold : C.sky} sw={3} />
              <span style={tx(52, C.ink, 800)}>{a[1]}</span>
            </Glass>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', opacity: s0 }}>
        <Glass style={{ padding: '12px 40px', borderRadius: 999, border: `2px solid ${C.gold}` }}>
          <span style={tx(42, C.gold, 800)}>kuota khusus aplikasi</span>
        </Glass>
      </div>
    </Stage>
  );
};

const VCheap: VC = () => {
  const { f } = useBeat();
  const hA = 380 * rise(f, 0, 25);
  const hB = 140 * rise(f, 28, 55);
  const arrow = rise(f, 40, 62);
  return (
    <Stage>
      <Svg>
        <rect x={150} y={600 - hA} width={220} height={hA} rx={20} fill={C.sky} opacity={0.85} />
        <rect x={530} y={600 - hB} width={220} height={hB} rx={20} fill={C.gold} />
        <text x={260} y={660} textAnchor="middle" fontFamily={FONT} fontSize={38} fontWeight={700} fill={C.ink}>Kuota biasa</text>
        <text x={640} y={660} textAnchor="middle" fontFamily={FONT} fontSize={38} fontWeight={700} fill={C.ink}>Kuota aplikasi</text>
        <path d="M290 190 Q450 90 600 400" fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeDasharray={700}
          strokeDashoffset={(1 - arrow) * 700} />
        <path d="M570 360 L602 410 L636 368" fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.95 ? 1 : 0} />
      </Svg>
    </Stage>
  );
};

const VLocal: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <Svg>
        <rect x={50} y={280} width={800} height={400} rx={40} fill="rgba(251,191,36,.05)" stroke={C.gold} strokeWidth={5} strokeDasharray="22 14" opacity={s} />
        <text x={450} y={344} textAnchor="middle" fontFamily={FONT} fontSize={42} fontWeight={800} fill={C.gold} opacity={s}>Dalam negeri</text>
        <g opacity={0.45}>
          <Rack x={600} y={20} w={240} f={f} />
          <text x={720} y={250} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={C.soft}>server asli</text>
        </g>
        {[0, 1, 2].map((i) => {
          const o = pc(f, fps, 20 + i * 16);
          return (
            <g key={i} transform={`translate(${90 + i * 255} ${390 + (1 - o) * 40})`} opacity={o}>
              <Rack x={0} y={0} w={225} f={f + i * 5} />
              <text x={112} y={252} textAnchor="middle" fontFamily={FONT} fontSize={30} fontWeight={700} fill={C.ink}>salinan</text>
            </g>
          );
        })}
        {[0, 1, 2].map((i) => {
          const t = (f / 50 + i / 3) % 1;
          return <circle key={i} cx={720 - t * 300} cy={260 + t * 160} r={9} fill={C.gold} opacity={1 - t * 0.4} />;
        })}
      </Svg>
    </Stage>
  );
};

const VRoutes: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  const far = o.mode === 'far';
  const route = far ? qpts([170, 400], [450, 20], [740, 400], 30) : [[170, 400], [560, 400]];
  return (
    <Stage>
      <Svg>
        <polyline points={poly(route)} fill="none" stroke={far ? C.sky : C.green} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" opacity={s} />
        {[0, 1, 2].map((i) => {
          const p = along(route, f * (far ? 0.006 : 0.016) + i / 3);
          return <circle key={i} cx={p[0]} cy={p[1]} r={10} fill={C.gold} style={{ filter: 'drop-shadow(0 0 8px rgba(251,191,36,.9))' }} />;
        })}
        {far ? (
          <g opacity={s}>
            <Rack x={620} y={330} w={230} f={f} />
            <text x={735} y={590} textAnchor="middle" fontFamily={FONT} fontSize={38} fontWeight={800} fill={C.ink}>Luar negeri</text>
            <rect x={340} y={250} width={220} height={64} rx={32} fill="rgba(251,191,36,.18)" stroke={C.gold} strokeWidth={3} />
            <text x={450} y={294} textAnchor="middle" fontFamily={FONT} fontSize={36} fontWeight={800} fill={C.gold}>kabel laut mahal</text>
            <NoSign cx={450} cy={150} r={110} delay={30} />
          </g>
        ) : (
          <g opacity={s}>
            <Rack x={560} y={290} w={230} f={f} />
            <text x={675} y={550} textAnchor="middle" fontFamily={FONT} fontSize={38} fontWeight={800} fill={C.ink}>Gudang lokal · Jakarta</text>
            <circle cx={675} cy={210} r={36} fill="rgba(52,211,153,.2)" stroke={C.green} strokeWidth={5} />
            <path d="M655 210 L671 226 L698 194" fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Svg>
      <Pic src={IMG.phone} cx={110} cy={400} s={0.36} style={{ opacity: s }} />
    </Stage>
  );
};

const VAccess: VC = () => {
  const { f, fps } = useBeat();
  const s = pc(f, fps);
  return (
    <Stage>
      <div style={{ position: 'absolute', left: 60, top: 190, width: 780, opacity: s, transform: `rotate(${-4 + Math.sin(f / 30) * 1.2}deg) scale(${0.9 + 0.1 * s})` }}>
        <Glass style={{ height: 340, display: 'flex', alignItems: 'center', gap: 40, padding: '0 50px', border: `2px solid ${C.gold}` }}>
          <Icon k="key" size={170} color={C.gold} sw={3} />
          <div>
            <div style={tx(72, C.ink, 900)}>IZIN AKSES</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 24, height: 60 }}>
              {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ width: 3 + (i % 4) * 3, background: C.soft, opacity: 0.8 }} />)}
            </div>
          </div>
        </Glass>
      </div>
    </Stage>
  );
};

const VPillars: VC = ({ o }) => {
  const { f, fps } = useBeat();
  const rows: string[][] = [['wave', 'Frekuensi radio'], ['tower', 'Menara pemancar'], ['cable', 'Kabel cahaya']];
  const cols = [C.sky, C.gold, C.violet];
  const count: number = o.count;
  const pre: number = o.pre || 0;
  return (
    <Stage>
      {rows.slice(0, count).map((r, i) => {
        const s = i < pre ? 1 : pc(f, fps, (i - pre) * 50);
        return (
          <div key={i} style={{ position: 'absolute', left: 20 + i * 295, top: 130, width: 270, opacity: s, transform: `translateY(${(1 - s) * 70}px)` }}>
            <Glass style={{ height: 480, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, borderColor: cols[i] }}>
              <Icon k={r[0]} size={140} color={cols[i]} sw={3} />
              <span style={tx(44, C.ink, 800, { textAlign: 'center', lineHeight: 1.1, padding: '0 16px' })}>{r[1]}</span>
            </Glass>
          </div>
        );
      })}
    </Stage>
  );
};

const VISUALS: Record<string, VC> = {
  phone: VPhone, qmark: VQmark, boxes: VBoxes, tank: VTank, weight: VWeight, drain: VDrain, fade10: VFade10,
  bits: VBits, media3: VMedia3, digits: VDigits, bit: VBit, byte: VByte, climb: VClimb, player: VPlayer,
  label: VLabel, envelope: VEnvelope, modem: VModem, radio: VRadio, road: VRoad, inout: VInOut, under: VUnder,
  hair: VHair, pulses: VPulses, satellite: VSatellite, ring99: VRing99, ocean: VOcean, route: VRoute, speed: VSpeed,
  globe: VGlobe, hazard: VHazard, serverflow: VServerFlow, stopwatch: VStopwatch, tag: VTag, toll: VToll,
  costs: VCosts, sim: VSim, bubble: VBubble, rack: VRack, meter: VMeter, spectrum: VSpectrum, lanes: VLanes,
  tiers: VTiers, clock: VClock, emptyroad: VEmptyRoad, apps: VApps, cheap: VCheap, local: VLocal, routes: VRoutes,
  access: VAccess, pillars: VPillars,
};

/* ------------------------------ 5. NASKAH SCENE ------------------------------
   t = detik mulai scene di dalam audio (hasil sinkronisasi dengan jeda suara).
   Scene berakhir saat scene berikutnya mulai. Tiap scene ±3–5 detik.
   layout: center | left (teks kiri) | right (teks kanan) | chapter | outro
-------------------------------------------------------------------------------- */
type Layout = 'center' | 'left' | 'right' | 'chapter' | 'outro';
type Beat = { t: number; layout: Layout; title: string; sub?: string; big?: string; v?: string; o?: VO };

const BEATS: Beat[] = [
  /* ===== PEMBUKA ===== */
  { t: 0, layout: 'center', title: 'Pernahkah kamu berhenti sejenak\ndan berpikir?' },
  { t: 3.73, layout: 'left', big: '10 GB', title: 'paket data\ndi aplikasi operator', v: 'phone' },
  { t: 8.2, layout: 'center', title: 'Sebenarnya, benda apa\nyang baru saja kamu beli?', v: 'qmark' },
  { t: 12.22, layout: 'right', title: 'Tidak ada kurir', sub: 'yang mengantar kardus ke depan rumahmu.', v: 'boxes' },
  { t: 15.52, layout: 'left', title: 'Tidak ada tangki rahasia', sub: 'yang tiba-tiba terisi penuh di dalam HP-mu.', v: 'tank' },
  { t: 20.47, layout: 'right', title: 'Berat ponselmu\ntidak bertambah', sub: 'satu gram pun.', v: 'weight' },
  { t: 24.44, layout: 'left', title: 'Tak punya wujud fisik,\ntapi bisa habis?', v: 'drain' },
  { t: 29.69, layout: 'right', title: 'Ke mana perginya\n10 GB itu?', v: 'fade10' },
  { t: 34.21, layout: 'center', title: 'Kita bedah dari hal paling dasar\ndi dunia digital', v: 'bits' },
  { t: 39.05, layout: 'left', title: 'Foto, pesan chat,\nvideo resolusi tinggi', v: 'media3' },
  { t: 43.64, layout: 'right', title: 'Semuanya hanya\nkombinasi dari\ndua angka', v: 'digits', o: { reveal: false } },
  { t: 46.92, layout: 'left', title: 'Satu dan nol.', sub: 'Dua angka untuk segalanya.', v: 'digits', o: { reveal: true } },
  { t: 49.5, layout: 'right', title: 'Satu angka “satu”\natau “nol”', sub: 'disebut bit.', v: 'bit' },
  { t: 52.75, layout: 'left', big: '8 bit', title: '= 1 byte', v: 'byte' },
  { t: 55.81, layout: 'right', title: 'Tumpuk sekitar\nsatu miliar byte…', v: 'climb' },
  { t: 58.98, layout: 'center', big: '1 GB', title: 'barulah lahir satu gigabyte', sub: '1.000.000.000 byte' },
  { t: 63.44, layout: 'left', title: 'Apa yang terjadi di udara\nsaat kamu menekan\ntombol play?', v: 'player', o: { mode: 'play' } },
  { t: 68.68, layout: 'right', title: 'Dalam hitungan milidetik,\nvideo tidak dikirim utuh', v: 'player', o: { mode: 'ms' } },
  { t: 72.97, layout: 'left', title: 'Dipotong-potong jadi\njutaan paket super kecil', v: 'player', o: { mode: 'cut' } },
  { t: 77.12, layout: 'right', title: 'Setiap paket diberi\nlabel alamat tujuan', v: 'label' },
  { t: 79.83, layout: 'left', title: 'Seperti amplop\nsurat digital', v: 'envelope' },
  { t: 82.79, layout: 'right', title: 'Chip modem mengubah\nangka 1 dan 0…', v: 'modem', o: { stage: 1 } },
  { t: 86.3, layout: 'left', title: '…menjadi gelombang\nelektromagnetik\ntak kasat mata', v: 'modem', o: { stage: 2 } },
  { t: 89.53, layout: 'right', title: 'Ditembakkan ke segala arah', sub: 'hingga ditangkap antena menara BTS terdekat.', v: 'radio' },
  { t: 95.44, layout: 'center', title: 'Kuota bukanlah “benda”\nyang disedot dari HP-mu', v: 'phone' },
  { t: 99.84, layout: 'left', title: 'Kuota adalah volume\nlalu lintas gelombang radio', v: 'road', o: { label: 'Lalu lintas data' } },
  { t: 102.8, layout: 'right', title: 'Keluar-masuk\ndari ponselmu', sub: 'setiap detik.', v: 'inout' },

  /* ===== BAB 2 ===== */
  { t: 106.0, layout: 'chapter', big: '2', title: 'Perjalanan Satu Klik\nMelintasi Samudra' },
  { t: 110.16, layout: 'left', title: 'Sinyal ditangkap\nmenara BTS', v: 'under', o: { stage: 'air' } },
  { t: 113.3, layout: 'right', title: 'Perjalanan udara itu\nlangsung berakhir', v: 'under', o: { stage: 'end' } },
  { t: 117.55, layout: 'left', title: 'Dari kaki menara,\ndata turun ke bawah tanah', v: 'under', o: { stage: 'down' } },
  { t: 121.63, layout: 'right', title: 'Masuk ke jaringan\nkabel serat optik', v: 'under', o: { stage: 'net' } },
  { t: 125.08, layout: 'left', title: 'Kabel kaca sehalus\nrambut manusia', v: 'hair' },
  { t: 128.15, layout: 'right', title: 'Di dalamnya, bukan lagi\ngelombang radio', v: 'pulses', o: { mode: 'noradio' } },
  { t: 131.09, layout: 'left', title: 'Melainkan kedipan\ncahaya laser', sub: 'menyala dan mati jutaan kali per detik.', v: 'pulses', o: { mode: 'laser' } },
  { t: 136.35, layout: 'right', title: 'Banyak orang mengira\ninternet antarnegara\nlewat satelit', v: 'satellite' },
  { t: 142.13, layout: 'left', big: '99%', title: 'lalu lintas internet dunia', v: 'ring99' },
  { t: 145.5, layout: 'right', title: 'justru merayap\ndi dasar laut!', v: 'ocean', o: { mode: 'bed' } },
  { t: 149.22, layout: 'left', title: 'Video dari server di\nSingapura atau Amerika', v: 'route' },
  { t: 153.1, layout: 'right', title: 'Kedipan cahaya meluncur\nribuan kilometer', v: 'ocean', o: { mode: 'labels' } },
  { t: 156.62, layout: 'left', title: 'lewat kabel laut\ndi dasar samudra', v: 'ocean', o: { mode: 'ship' } },
  { t: 159.8, layout: 'right', big: '200.000', title: 'km per detik', sub: 'kecepatan cahaya di dalam kabel kaca.', v: 'speed' },
  { t: 165.68, layout: 'left', title: 'Cukup cepat mengelilingi\nBumi lima kali\ndalam satu detik', v: 'globe' },
  { t: 170.31, layout: 'right', title: 'Musuh terbesar\nbukan cuaca mendung', v: 'hazard', o: { kind: 'cloud' } },
  { t: 175.57, layout: 'left', title: 'Jangkar kapal besar\nyang tersangkut', v: 'hazard', o: { kind: 'anchor' } },
  { t: 179.07, layout: 'right', title: 'Gigitan ikan hiu', sub: 'yang penasaran dengan medan elektromagnetik kabel.', v: 'hazard', o: { kind: 'shark' } },
  { t: 184.05, layout: 'left', title: 'Server tujuan menerima\npaketmu dan mengambil\nvideo yang kamu minta', v: 'serverflow', o: { mode: 'in' } },
  { t: 188.45, layout: 'right', title: 'Menembakkannya kembali\nlewat jalur cahaya\nhingga muncul di layar', v: 'serverflow', o: { mode: 'out' } },
  { t: 194.13, layout: 'left', big: '< 0,1 detik', title: 'pulang-pergi lintas benua', v: 'stopwatch' },

  /* ===== BAB 3 ===== */
  { t: 199.27, layout: 'chapter', big: '3', title: 'Kalau Gelombang Radio Gratis,\nKenapa Kuota Dijual?' },
  { t: 204.87, layout: 'left', title: 'Gelombang elektromagnetik\nada di alam, secara gratis', v: 'tag', o: { icon: 'wave', head: 'Gratis', sub: 'gelombang di alam' } },
  { t: 209.48, layout: 'right', title: 'Cahaya laser\nhanya butuh listrik', v: 'tag', o: { icon: 'bolt', head: 'Listrik', sub: 'cahaya laser' } },
  { t: 212.45, layout: 'left', title: 'Lalu kenapa kita bayar\npuluhan ribu rupiah\nsetiap bulan?', v: 'tag', o: { icon: 'none', head: 'Rp ??.000', sub: 'setiap bulan' } },
  { t: 216.96, layout: 'right', title: 'Jawabannya terletak\npada jalan tolnya', v: 'toll' },
  { t: 219.85, layout: 'left', title: 'Menara BTS\ndan sewa lahan', v: 'costs', o: { items: [['tower', 'Membangun menara BTS'], ['land', 'Menyewa lahan']] } },
  { t: 224.9, layout: 'right', title: 'Kabel laut dan listrik\nserver 24 jam nonstop', sub: 'membutuhkan biaya triliunan rupiah.', v: 'costs', o: { items: [['cable', 'Kabel serat optik bawah laut'], ['bolt', 'Listrik server 24 jam']], total: true } },
  { t: 231.17, layout: 'left', title: 'Banyak yang mengira\nkartu SIM seperti\ntangki bensin', sub: 'yang menyimpan kuota.', v: 'sim', o: { mode: 'tank' } },
  { t: 237.47, layout: 'right', title: 'Padahal, kartu SIM-mu\nkosong melompong!', v: 'sim', o: { mode: 'empty' } },
  { t: 240.35, layout: 'left', title: 'Hanya kartu identitas digital', sub: 'yang memberi tahu operator siapa kamu.', v: 'sim', o: { mode: 'id' } },
  { t: 244.5, layout: 'right', title: '“Halo, ini nomor\nmilik Budi.”', v: 'bubble', o: { delay: 42 } },
  { t: 247.92, layout: 'center', title: 'Lalu, di mana\nkuotamu disimpan?', v: 'qmark' },
  { t: 251.16, layout: 'left', title: 'Gateway server', sub: 'komputer pusat milik operator.', v: 'rack' },
  { t: 255.81, layout: 'right', title: 'Bekerja persis seperti\nmeteran air PDAM\ndi depan rumahmu', v: 'meter', o: { mode: 'house' } },
  { t: 260.21, layout: 'left', title: 'Meteran tidak menyimpan air', sub: 'ia hanya menghitung liter yang mengalir lewat pipa.', v: 'meter', o: { mode: 'flow' } },
  { t: 265.08, layout: 'right', title: 'Begitu pula\nserver operator', v: 'rack', o: { mini: true } },
  { t: 267.96, layout: 'left', title: 'Ia menghitung setiap byte\nyang lewat atas namamu', v: 'meter', o: { mode: 'bytes' } },
  { t: 271.44, layout: 'right', title: 'Menyentuh batas paket?', sub: 'Keran aksesnya langsung ditutup.', v: 'meter', o: { mode: 'limit' } },
  { t: 276.36, layout: 'left', title: 'Operator juga membayar\nsewa frekuensi radio\nkepada negara', v: 'spectrum', o: { mode: 'bands' } },
  { t: 279.83, layout: 'right', title: 'Lewat lelang spektrum', v: 'spectrum', o: { mode: 'auction' } },
  { t: 283.03, layout: 'left', title: 'Agar sinyal antar-operator\ntak saling bertabrakan\ndi udara', v: 'lanes' },

  /* ===== BAB 4 ===== */
  { t: 286.9, layout: 'chapter', big: '4', title: 'Kenapa Ada Kuota Malam\ndan Kuota Aplikasi?' },
  { t: 291.75, layout: 'center', title: 'Kalau sistemnya hanya menghitung\njumlah byte, kenapa kuotanya dibagi-bagi?', v: 'bits' },
  { t: 296.2, layout: 'right', title: 'Kuota utama,\nkuota malam,\nkuota aplikasi', v: 'tiers' },
  { t: 301.33, layout: 'left', title: 'Bayangkan jaringan internet\nseperti jalan tol', v: 'road', o: { label: 'Jalan tol' } },
  { t: 304.5, layout: 'right', title: 'Jam sibuk:\npukul tujuh sampai\nsepuluh malam', v: 'clock', o: { h: 19 } },
  { t: 307.6, layout: 'left', title: 'Macet total', sub: 'jutaan orang menonton video bersamaan.', v: 'road', o: { label: 'Jam sibuk', tint: 'red' } },
  { t: 312.43, layout: 'right', title: 'Pukul dua dini hari,\njalan tol kosong melompong', v: 'clock', o: { h: 2 } },
  { t: 317.59, layout: 'left', big: 'Kuota malam', title: '= diskon dari operator', v: 'tag', o: { icon: 'moon', head: 'Diskon', sub: 'kuota malam' } },
  { t: 321.0, layout: 'right', title: 'Agar pengguna mau\n“berkendara” saat\njalanan sedang sepi', v: 'emptyroad' },
  { t: 324.0, layout: 'left', title: 'Kuota khusus aplikasi', sub: 'seperti YouTube atau TikTok', v: 'apps' },
  { t: 327.8, layout: 'right', title: 'Bisa dijual\njauh lebih murah', v: 'cheap' },
  { t: 331.05, layout: 'left', title: 'Karena perusahaan aplikasi\nmenaruh salinan server\ndi dalam negeri', v: 'local' },
  { t: 336.89, layout: 'right', title: 'Datamu tak perlu menyewa\nkabel laut internasional\nyang mahal', v: 'routes', o: { mode: 'far' } },
  { t: 342.77, layout: 'left', title: 'Cukup ambil dari\ngudang lokal di Jakarta', v: 'routes', o: { mode: 'near' } },
  { t: 346.09, layout: 'right', title: 'Saat kamu membeli\nkuota 10 GB…', v: 'phone', o: { badge: '10 GB' } },
  { t: 350.3, layout: 'left', title: '…kamu tidak membeli\nbenda digital apa pun', v: 'fade10' },
  { t: 354.65, layout: 'right', title: 'Kamu menyewa\nizin akses', v: 'access' },
  { t: 357.6, layout: 'left', title: 'dan kapasitas lalu lintas\ndi atas mahakarya\ninfrastruktur manusia', v: 'road', o: { label: 'Kapasitas lalu lintas' } },
  { t: 361.71, layout: 'right', title: 'Frekuensi radio\ntak kasat mata\ndan menara pemancar', v: 'pillars', o: { count: 2, pre: 0 } },
  { t: 365.3, layout: 'left', title: 'Hingga ribuan kilometer\nkabel cahaya\ndi dasar samudra', v: 'pillars', o: { count: 3, pre: 2 } },
  { t: 369.93, layout: 'center', title: 'Itulah cara kerja\nkuota internet', sub: 'Izin akses + kapasitas lalu lintas' },
  { t: 372.1, layout: 'outro', big: 'Bedah Dunia', title: 'Sampai jumpa di\nepisode berikutnya', sub: 'tempat kita membongkar cara kerja\nsegala hal di sekitar kita', o: { subAt: 3.2 } },
];

/* ------------------------------ 6. TATA LETAK SCENE ------------------------------ */
const TextBlock: React.FC<{ b: Beat; center?: boolean; colW?: number }> = ({ b, center, colW = 800 }) => {
  const { f, fps } = useBeat();
  const lines = b.title.split('\n');
  const longest = Math.max(...lines.map((l) => l.length));
  const base = center ? 100 : b.layout === 'chapter' ? 92 : b.big ? 62 : 70;
  const size = Math.max(52, Math.min(base, Math.floor((center ? 1560 : colW) / (longest * 0.56))));
  const bigSize = center ? 200 : b.big && b.big.length > 6 ? 100 : 150;
  const subAt = b.o && b.o.subAt ? Math.round(b.o.subAt * fps) : 14 + lines.length * 5;
  return (
    <div style={{ textAlign: center ? 'center' : 'left', width: '100%' }}>
      {b.big && (
        <div style={{ ...tx(bigSize, C.gold, 900, { lineHeight: 1.02, letterSpacing: -3, marginBottom: 14 }),
          opacity: pc(f, fps), transform: `translateY(${(1 - pc(f, fps)) * 40}px)`, textShadow: '0 0 60px rgba(251,191,36,.35)' }}>{b.big}</div>
      )}
      {lines.map((ln, i) => {
        const s = pc(f, fps, 4 + i * 5);
        return (
          <div key={i} style={{ ...tx(size, C.ink, 800, { lineHeight: 1.1, letterSpacing: -1.5 }), opacity: s, transform: `translateY(${(1 - s) * 36}px)` }}>{ln}</div>
        );
      })}
      {b.sub && (
        <div style={{ ...tx(center ? 52 : 42, C.soft, 500, { lineHeight: 1.3, marginTop: 28, whiteSpace: 'pre-line' }), opacity: rise(f, subAt, subAt + 16),
          transform: `translateY(${(1 - rise(f, subAt, subAt + 16)) * 20}px)` }}>{b.sub}</div>
      )}
    </div>
  );
};

const BeatView: React.FC<{ b: Beat; dur: number }> = ({ b, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const V = b.v ? VISUALS[b.v] : undefined;
  const o = b.o || {};
  const fade = interpolate(f, [0, 8], [0, 1], CL) * interpolate(f, [dur, dur + OVERLAP], [1, 0], CL);
  const vin = pc(f, fps, 3);

  if (b.layout === 'chapter') {
    const s = pc(f, fps, 2);
    return (
      <AbsoluteFill style={{ opacity: fade, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 90 }}>
        <div style={{ position: 'relative', width: 340, height: 340, transform: `scale(${0.7 + 0.3 * s})`, opacity: s }}>
          <svg width={340} height={340} viewBox="0 0 340 340" style={{ position: 'absolute', inset: 0 }}>
            <circle cx={170} cy={170} r={160} fill="rgba(251,191,36,.08)" stroke={C.gold} strokeWidth={4} />
            <circle cx={170} cy={170} r={146} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="6 14"
              transform={`rotate(${f * 0.8} 170 170)`} opacity={0.7} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(230, C.gold, 900) }}>{b.big}</div>
        </div>
        <div style={{ width: 1050 }}><TextBlock b={{ ...b, big: undefined }} colW={1050} /></div>
      </AbsoluteFill>
    );
  }

  if (b.layout === 'center' || b.layout === 'outro') {
    return (
      <AbsoluteFill style={{ opacity: fade, alignItems: 'center', justifyContent: 'center' }}>
        {V && (
          <div style={{ position: 'absolute', left: 510, top: 160, width: 900, height: 760, transform: 'scale(1.15)', opacity: 0.24 * vin }}>
            <V o={o} />
          </div>
        )}
        <div style={{ width: 1560 }}><TextBlock b={b} center /></div>
      </AbsoluteFill>
    );
  }

  const left = b.layout === 'left';
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <div style={{ position: 'absolute', top: 120, bottom: 120, left: left ? 150 : 1010, width: left ? 800 : 760, display: 'flex', alignItems: 'center' }}>
        <TextBlock b={b} colW={left ? 800 : 760} />
      </div>
      {V && (
        <div style={{ position: 'absolute', left: left ? 990 : 138, top: 206, width: 900, height: 760, opacity: vin,
          transform: `translateX(${(left ? 1 : -1) * (1 - vin) * 70}px) scale(0.88)`, transformOrigin: 'top left' }}>
          <V o={o} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------ 7. LATAR & HUD ------------------------------ */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', width: 1200, height: 1200, left: -260 + Math.sin(f / 180) * 120, top: -480 + Math.cos(f / 220) * 80,
        background: 'radial-gradient(circle, rgba(56,189,248,.20), transparent 62%)' }} />
      <div style={{ position: 'absolute', width: 1100, height: 1100, right: -300 + Math.cos(f / 200) * 100, bottom: -520 + Math.sin(f / 170) * 80,
        background: 'radial-gradient(circle, rgba(251,191,36,.13), transparent 62%)' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1.5px, transparent 1.5px)', backgroundSize: '48px 48px' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
    </AbsoluteFill>
  );
};

const Hud: React.FC<{ chapter: string; progress: number }> = ({ chapter, progress }) => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', left: 150, right: 150, top: 48, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.12)' }}>
      <div style={{ width: `${progress * 100}%`, height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${C.sky}, ${C.gold})` }} />
    </div>
    <div style={{ position: 'absolute', left: 150, top: 72, display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={tx(30, C.gold, 800)}>Bedah Dunia</span>
      <span style={tx(28, C.mute, 500)}>{chapter}</span>
    </div>
  </AbsoluteFill>
);

/* ------------------------------ 8. KOMPONEN UTAMA ------------------------------ */
export const ClaudeScene: React.FC = () => {
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  // pemetaan detik-audio → frame, otomatis mengikuti durationInFrames
  const k = durationInFrames / (AUDIO_SECONDS * fps);
  const starts = BEATS.map((b) => Math.round(b.t * fps * k));
  const sec = frame / (fps * k);
  let ci = 0;
  CHAPTERS.forEach((c, i) => {
    if (sec >= c.t) ci = i;
  });
  const scale = Math.min(width / W, height / H);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile(AUDIO_FILE)} />
      <div
        style={{
          position: 'absolute',
          left: (width - W * scale) / 2,
          top: (height - H * scale) / 2,
          width: W,
          height: H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          overflow: 'hidden',
          fontFamily: FONT,
        }}
      >
        <Background />
        {BEATS.map((b, i) => {
          const from = starts[i];
          const next = i + 1 < BEATS.length ? starts[i + 1] : durationInFrames;
          const dur = Math.max(1, next - from);
          return (
            <Sequence key={i} from={from} durationInFrames={dur + OVERLAP}>
              <BeatCtx.Provider value={{ dur }}>
                <BeatView b={b} dur={dur} />
              </BeatCtx.Provider>
            </Sequence>
          );
        })}
        <Hud chapter={CHAPTERS[ci].name} progress={Math.min(1, frame / durationInFrames)} />
      </div>
    </AbsoluteFill>
  );
};

export default ClaudeScene;