/**
 * ClaudeScene — "Prajurit yang Tidak Pernah Diberi Tahu"
 * Motion graphic vertikal 1080x1920 @ 30 fps (± 81,2 detik) — HANYA memakai `react` dan `remotion`.
 * Semua gambar (tokoh, hutan, peta, selebaran, senapan) digambar dengan SVG/CSS lewat kode:
 * tanpa file gambar dan tanpa font eksternal.
 *
 * Satu-satunya berkas luar adalah AUDIO (taruh di folder `public/`):
 *   public/voiceover.wav   ← Generated_Audio_December_03__2026_-_12_43PM.wav
 *   public/musik.mp3       ← sb_adriftamonginfinitestars_chosic_com_.mp3
 * (ubah nama di VO_FILE / MUSIC_FILE di bawah bila perlu)
 *
 * Daftarkan di Root.tsx:
 *   <Composition id="ClaudeScene" component={ClaudeScene}
 *     durationInFrames={CLAUDE_SCENE_CONFIG.durationInFrames} fps={30} width={1080} height={1920} />
 */
import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const CLAUDE_SCENE_CONFIG = { durationInFrames: 2436, fps: 30, width: 1080, height: 1920 } as const;

/* ───────────────────────── PENGATURAN ───────────────────────── */
const VO_FILE = "voiceover.wav";
const MUSIC_FILE = "musik.mp3";
const USE_AUDIO = true; // false → render bisu (mis. untuk pratinjau cepat)
const MUSIC_LOUD = 0.34; // volume musik saat narator diam
const MUSIC_DUCK = 0.2; // seberapa jauh musik turun saat narator bicara

const FPS = 30;
const W = 1080;
const H = 1920;
const TOTAL = CLAUDE_SCENE_CONFIG.durationInFrames;

type V2 = [number, number];

/* ───────────────────────── PALET (sinematik-zaitun) ───────────────────────── */
const C = {
  ink: "#040903", deep: "#0a160a", forest: "#14301a", moss: "#26451a", leaf: "#3a5a1a",
  olive: "#5b6218", oliveLit: "#7d7a1c", oliveDk: "#2b3210",
  gold: "#e3b909", goldLit: "#f6d84a", amber: "#ff9a2e",
  crimson: "#7a0f0a", crimsonDk: "#2a0603", blood: "#b3261a",
  skinLit: "#d9a843", skinMid: "#b3852d", skinDk: "#5a5622",
  paper: "#e9d9b0", cream: "#f4ecd0", white: "#ece6cc",
  steel: "#3a4148", steelLit: "#7a8690", wood: "#7a4a1c", woodDk: "#3a2110", brass: "#c9a227",
  leather: "#6b3a1a", leatherDk: "#2e1708", boot: "#0c0d09",
  night: "#050b1c", nightMid: "#122447", nightLit: "#2d4f86",
};
const FONT_H = "Impact, 'Arial Black', 'Archivo Black', Anton, 'Helvetica Neue', Arial, sans-serif";
const FONT_B = "'Poppins', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

/* ───────────────────────── UTIL ───────────────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix2 = (a: V2, b: V2, t: number): V2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const sec = (s: number) => Math.round(s * FPS);
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
const eback = Easing.out(Easing.back(1.7));
/** progres 0..1 antara frame a dan b (lokal scene) */
const pr = (f: number, a: number, b: number, e: (t: number) => number = eo) => e(clamp((f - a) / (b - a)));
const R = (seed: number, i = 0) => random(`cs-${seed}-${i}`);
const pts = (a: V2[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
const rad = (d: number) => (d * Math.PI) / 180;

const GFrame = createContext(0); // frame global
const CamCtx = createContext({ p: 0, zoom: 0, panX: 0, panY: 0, shake: 0, f: 0 });

/* ───────────────────────── DATA AUDIO ─────────────────────────
 * Envelope suara narator, 1 digit (0–9) per frame, diukur dari berkas WAV.
 * Dipakai untuk gerak mulut komandan dan denyut cahaya. */
const MOUTH_STR = [
  "789988887788885368766777410001110025888777788987888888877788888877634677776556655788876788887545777787411479999999998889",
  "998753100000001258998424799899752012344432247877888888887778875578875200147777666678998778874578766664200000000001223322",
  "211356762147788863356788888887777754567889999885346777777777789974347777776410025777888899888887777666664100000000000000",
  "257865564114686446776435776678998522333213688887631146777752257777778988878876411223344357777763113678852466677645766776",
  "788888778863210000000000000011111122111110000001588756898877689999999999876765566456777788754666677775456788888888777777",
  "776543210000000000000000025888888888888765777777888887887777777677535776655778898887532001122333312689877788888888888777",
  "877888876667777788766666777754457877667887777777765555320000000000000000000000001478777777777656788876555310000015678998",
  "778888888755788889888988877888877787767877776678753588888888888888986212233213688888776421467641258888887765787775357887",
  "788753310000000000000121112233221000268888887520268888887677788887656667875468632126888777777753577777642000000122321378",
  "667888998767888877888778998899998877778888888742487311001223333489998886312687788866788985358888886556799888778999888888",
  "864588875323223677645777777777887678888877788877766788888776424423666543100000000111211111000000269886568999888887787676",
  "335776655431110000000000025886469988964699888899987776468657877775468778997678998656668888888877788752000122233332235888",
  "888887655776677888875100002688888886688423788888877788888889999987766777776675225664321000000111112211100000000000000268",
  "888888889987778899985202686447888999987887778852137999988667887768888766676421000001478887678622688888888888888888888889",
  "887887789875237988899887788788436887546777766667764320000000000000132101112211100000000147887789886310000002589998999988",
  "864687678999999999767878766788876456531012123323312699866787578899988898889876789889887888887778962378752000111268999876",
  "776788733699997678987788878864688778888976688888535777776678987664310000001122211110000001467888888898777887775345412662",
  "257788888877535754577667777774357655321000000000000013665357777765313578999974578887778999986457788777522688632588778888",
  "752157888888887788767887777777777767766777765420000001222222111000000000025889998877641000258777888763224799999999862026",
  "888888766665410000012222114788877899733688647888778987665567777777787786226875226888754589864310001588752258988877786202",
  "799974368875357776435765210000000000",
].join("");
const mouthAt = (g: number) => (MOUTH_STR.charCodeAt(clamp(Math.round(g), 0, MOUTH_STR.length - 1)) - 48) / 9;
const speaking = (g: number) => Math.max(mouthAt(g - 6), mouthAt(g - 3), mouthAt(g), mouthAt(g + 3), mouthAt(g + 6));

/* ───────────────────────── SUBTITLE ─────────────────────────
 * Teks dari SRT (tanpa watermark TurboScribe, salah-dengar dikoreksi), waktu disetel ke jeda nyata audio. */
const SUBS: { a: number; b: number; t: string }[] = [
  { a: 0.05, b: 3.5, t: "Bayangkan, kamu bersembunyi di tengah hutan belantara" },
  { a: 3.5, b: 5.12, t: "Pulau Lubang, Filipina," },
  { a: 5.12, b: 7.5, t: "selama hampir 3 dekade." },
  { a: 7.8, b: 11.55, t: "Setiap gemerisik daun di telingamu adalah tanda bahaya," },
  { a: 12.03, b: 14.65, t: "dan setiap langkahmu harus tanpa suara" },
  { a: 14.65, b: 16.5, t: "agar tidak terdeteksi musuh." },
  { a: 17.6, b: 20.25, t: "Tahun 1945 sudah lama berlalu." },
  { a: 20.87, b: 22.95, t: "Perang Dunia Kedua sebenarnya telah usai," },
  { a: 23.07, b: 25.95, t: "dan dunia di luar sana sudah hidup dalam damai." },
  { a: 26.7, b: 27.65, t: "Namun bagimu," },
  { a: 27.77, b: 29.0, t: "selebaran pengumuman menyerah" },
  { a: 29.0, b: 32.3, t: "yang jatuh dari langit hanyalah tipu muslihat musuh." },
  { a: 32.73, b: 35.5, t: "Kamu terus merawat senapan Arisaka-mu," },
  { a: 35.7, b: 37.8, t: "memperbaiki seragammu yang mulai lapuk," },
  { a: 37.9, b: 40.45, t: "dan bertahan hidup dari buah-buahan hutan" },
  { a: 40.45, b: 42.5, t: "serta hasil jarahan di desa sekitar." },
  { a: 43.23, b: 44.5, t: "Tahun berganti tahun," },
  { a: 44.87, b: 48.8, t: "rekan-rekanmu satu per satu gugur atau menyerah," },
  { a: 48.9, b: 51.1, t: "hingga akhirnya kamu bertahan sendirian di dalam hutan." },
  { a: 51.93, b: 54.7, t: "Kamu menolak percaya bahwa perang telah berakhir," },
  { a: 54.8, b: 57.85, t: "sampai komandanmu sendiri datang memberi perintah langsung." },
  { a: 58.93, b: 61.3, t: "Hingga pada Maret 1974," },
  { a: 61.37, b: 63.55, t: "mantan komandanmu benar-benar" },
  { a: 63.6, b: 66.3, t: "datang membacakan Perintah Gencatan Senjata secara resmi." },
  { a: 67.0, b: 69.35, t: "Barulah saat itu kamu meletakkan senjatamu." },
  { a: 69.77, b: 73.7, t: "Setelah 29 tahun bertempur dalam perang yang sudah lama selesai," },
  { a: 74.47, b: 76.5, t: "kamu adalah Hiroo Onoda," },
  { a: 76.67, b: 79.2, t: "prajurit intelijen Kekaisaran Jepang terakhir" },
  { a: 79.2, b: 81.0, t: "yang paling setia pada perintah." },
];

/* ═════════════════════ PRIMITIF GAMBAR (cel-shaded, cahaya dari kiri-atas) ═════════════════════ */
const LIGHT: V2 = [-0.62, -0.78];

/** gradien bertepi keras: separuh terang, separuh gelap */
const HG: React.FC<{ id: string; x1: number; y1: number; x2: number; y2: number; a: string; b: string; at?: number }> = ({
  id, x1, y1, x2, y2, a, b, at = 0.5,
}) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
    <stop offset={0} stopColor={a} />
    <stop offset={at} stopColor={a} />
    <stop offset={at} stopColor={b} />
    <stop offset={1} stopColor={b} />
  </linearGradient>
);

/** anggota badan meruncing dengan bayangan keras + garis cahaya tepi */
const Limb: React.FC<{
  id: string; a: V2; b: V2; w1: number; w2: number; lit: string; shade: string; rim?: string | null;
}> = ({ id, a, b, w1, w2, lit, shade, rim = "#ffb347" }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L;
  let ny = dx / L;
  if (nx * LIGHT[0] + ny * LIGHT[1] > 0) { nx = -nx; ny = -ny; } // n → sisi bayangan
  const p1: V2 = [a[0] - (nx * w1) / 2, a[1] - (ny * w1) / 2];
  const p2: V2 = [a[0] + (nx * w1) / 2, a[1] + (ny * w1) / 2];
  const p3: V2 = [b[0] + (nx * w2) / 2, b[1] + (ny * w2) / 2];
  const p4: V2 = [b[0] - (nx * w2) / 2, b[1] - (ny * w2) / 2];
  const r = Math.max(w1, w2) / 2;
  const cx = (a[0] + b[0]) / 2;
  const cy = (a[1] + b[1]) / 2;
  return (
    <g>
      <defs>
        <HG id={id} x1={cx - nx * r} y1={cy - ny * r} x2={cx + nx * r} y2={cy + ny * r} a={lit} b={shade} at={0.56} />
      </defs>
      <polygon points={pts([p1, p2, p3, p4])} fill={`url(#${id})`} />
      <circle cx={a[0]} cy={a[1]} r={w1 / 2} fill={`url(#${id})`} />
      <circle cx={b[0]} cy={b[1]} r={w2 / 2} fill={`url(#${id})`} />
      {rim && <line x1={p1[0]} y1={p1[1]} x2={p4[0]} y2={p4[1]} stroke={rim} strokeWidth={3} opacity={0.5} strokeLinecap="round" />}
    </g>
  );
};

/** tangan besar (proporsi karikatural seperti referensi); jari mengarah ke atas (−y) sebelum diputar */
const Hand: React.FC<{
  id: string; x: number; y: number; rot?: number; s?: number; lit: string; shade: string; grip?: number;
}> = ({ id, x, y, rot = 0, s = 1, lit, shade, grip = 0 }) => {
  const k = 1 - grip * 0.55;
  const fingers = [
    { bx: -18, by: -8, a: -9, l: 38 },
    { bx: -6, by: -11, a: -3, l: 45 },
    { bx: 7, by: -11, a: 3, l: 43 },
    { bx: 19, by: -8, a: 10, l: 34 },
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(0 -38)`}>
      <defs><HG id={id} x1={-30} y1={0} x2={30} y2={0} a={lit} b={shade} at={0.58} /></defs>
      {fingers.map((f, i) => {
        const tx = f.bx + Math.sin(rad(f.a)) * f.l * k;
        const ty = f.by - Math.cos(rad(f.a)) * f.l * k + grip * 20;
        return (
          <g key={i}>
            <line x1={f.bx} y1={f.by} x2={tx} y2={ty} stroke={shade} strokeWidth={14} strokeLinecap="round" />
            <line x1={f.bx - 2} y1={f.by} x2={tx - 2} y2={ty} stroke={lit} strokeWidth={9} strokeLinecap="round" />
          </g>
        );
      })}
      <polygon points="-27,-8 27,-10 31,26 0,40 -29,24" fill={`url(#${id})`} />
      <line x1={-26} y1={16} x2={-44 + grip * 8} y2={-8 + grip * 16} stroke={shade} strokeWidth={16} strokeLinecap="round" />
      <line x1={-27} y1={16} x2={-45 + grip * 8} y2={-8 + grip * 16} stroke={lit} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

const starPts = (cx: number, cy: number, ro: number, ri: number): string =>
  Array.from({ length: 10 }, (_, i) => {
    const a = rad(-90 + i * 36);
    const r = i % 2 === 0 ? ro : ri;
    return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

/* ───────────── KEPALA (sudut bersudut, mata besar pucat, alis tebal) ───────────── */
type Expr = { brow: number; browY: number; eye: number; lid: number; mouth: number; mw: number; jaw: number };
const EXPR: Record<string, Expr> = {
  calm: { brow: 0, browY: 0, eye: 0.9, lid: 0, mouth: -0.1, mw: 1, jaw: 0 },
  tense: { brow: -7, browY: -4, eye: 1.05, lid: 0, mouth: -0.6, mw: 0.9, jaw: 0.3 },
  alert: { brow: -4, browY: -9, eye: 1.2, lid: 0, mouth: -0.2, mw: 0.8, jaw: 0.1 },
  angry: { brow: 10, browY: 2, eye: 0.85, lid: 0.25, mouth: -0.9, mw: 1.1, jaw: 0.9 },
  suspicious: { brow: 5, browY: 3, eye: 0.6, lid: 0.45, mouth: -0.4, mw: 0.85, jaw: 0.3 },
  tired: { brow: -3, browY: 5, eye: 0.62, lid: 0.5, mouth: -0.5, mw: 0.9, jaw: 0 },
  resolute: { brow: 3, browY: 0, eye: 0.9, lid: 0.1, mouth: -0.2, mw: 1, jaw: 0.6 },
  sad: { brow: -8, browY: 2, eye: 0.7, lid: 0.3, mouth: -0.7, mw: 0.8, jaw: 0 },
  kind: { brow: -2, browY: -1, eye: 0.85, lid: 0.1, mouth: 0.25, mw: 0.9, jaw: 0 },
};
const FACE = "M -46,-62 L 46,-62 L 54,-28 L 50,8 L 38,48 L 16,72 L -16,72 L -38,48 L -50,8 L -54,-28 Z";

const Head: React.FC<{
  id: string; x: number; y: number; s?: number; turn?: number; tilt?: number; expr?: string | Expr;
  mouth?: number; look?: V2; blink?: number; cap?: boolean; hair?: boolean; age?: number;
}> = (p) => {
  const { id, x, y, s = 1, turn = 0, tilt = 0, mouth = 0, look = [0, 0], blink = 0, cap = true, hair = false, age = 0 } = p;
  const ex: Expr = typeof p.expr === "object" ? p.expr : EXPR[p.expr ?? "calm"];
  const tx = turn * 13;
  const eyeH = ex.eye * (1 - blink);
  const open = clamp(mouth);
  const cy = 48 - ex.mouth * 6;
  const my = 46 + ex.mouth * 3;
  const mw = 17 * ex.mw;
  const mouthPath = `M ${tx - mw},${cy} Q ${tx},${my + open * 28} ${tx + mw},${cy} Q ${tx},${my - (ex.mouth < 0 ? 2 : -1)} ${tx - mw},${cy} Z`;
  const mouthClosed = `M ${tx - mw},${cy} Q ${tx},${my} ${tx + mw},${cy}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <defs>
        <HG id={`${id}-f`} x1={-54} y1={0} x2={54} y2={0} a={C.skinLit} b={C.skinDk} at={0.57 + turn * 0.05} />
        <HG id={`${id}-c`} x1={-52} y1={0} x2={52} y2={0} a={C.olive} b={C.oliveDk} at={0.56} />
        <clipPath id={`${id}-m`}><path d={mouthPath} /></clipPath>
        {([-1, 1] as const).map((sg) => {
          const ix = tx + sg * 8; const ox = tx + sg * 37; const mx = (ix + ox) / 2;
          const up = 22 * eyeH * (1 - ex.lid); const lo = 12 * eyeH;
          return <clipPath key={sg} id={`${id}-e${sg}`}><path d={`M ${ix},-9 Q ${mx},${-9 - up} ${ox},-9 Q ${mx},${-9 + lo} ${ix},-9 Z`} /></clipPath>;
        })}
      </defs>
      {/* telinga */}
      <polygon points="-52,-8 -63,-14 -64,16 -52,24" fill={C.skinMid} />
      <polygon points="52,-8 63,-14 64,16 52,24" fill={C.skinDk} />
      {/* wajah */}
      <path d={FACE} fill={`url(#${id}-f)`} />
      <polygon points="-50,8 -30,12 -36,46 -38,48" fill={C.skinMid} opacity={0.55} />
      <polygon points="-38,48 38,48 16,72 -16,72" fill="#10140a" opacity={0.2 + age * 0.12} />
      <polygon points="-50,-38 50,-38 46,-26 -46,-26" fill="#0b0f05" opacity={0.28} />
      {/* kerut */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${tx - 30 + i * 4},${-48 + i * 5} L ${tx + 8},${-50 + i * 5}`} stroke="#201a06" strokeWidth={2.4} opacity={0.1 + age * 0.45} fill="none" />
      ))}
      <path d={`M ${tx - 21},24 Q ${tx - 28},38 ${tx - 19},49`} stroke="#201a06" strokeWidth={2.6} fill="none" opacity={0.25 + age * 0.4} />
      <path d={`M ${tx + 21},24 Q ${tx + 28},38 ${tx + 19},49`} stroke="#201a06" strokeWidth={2.6} fill="none" opacity={0.2 + age * 0.35} />
      {/* mata */}
      {([-1, 1] as const).map((sg) => {
        const ix = tx + sg * 8; const ox = tx + sg * 37; const mx = (ix + ox) / 2;
        const up = 22 * eyeH * (1 - ex.lid); const lo = 12 * eyeH;
        const px = mx + look[0] * 6; const py = -9 + look[1] * 3;
        return (
          <g key={sg}>
            <path d={`M ${ix},-9 Q ${mx},${-9 - up} ${ox},-9 Q ${mx},${-9 + lo} ${ix},-9 Z`} fill="#e6e1b5" />
            <g clipPath={`url(#${id}-e${sg})`}>
              <circle cx={px} cy={py} r={7.2} fill="#7f9a2c" />
              <circle cx={px} cy={py} r={3.4} fill="#070a03" />
              <circle cx={px + 2.4} cy={py - 2.4} r={1.9} fill="#fff8d0" />
            </g>
            <path d={`M ${ix},-9 Q ${mx},${-9 - up} ${ox},-9`} stroke="#0d0f06" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={`M ${ix + sg * 3},-4 Q ${mx},${-3 + lo + 5} ${ox - sg * 3},-3`} stroke="#201a06" strokeWidth={2.4} fill="none" opacity={0.25 + age * 0.3} />
            {/* alis */}
            {(() => {
              const y0 = -29 + ex.browY; const yi = y0 + ex.brow; const yo = y0 - ex.brow * 0.35;
              const bo = tx + sg * 43; const bi = tx + sg * 5;
              return <polygon points={pts([[bo, yo - 4], [bi, yi - 6], [bi, yi + 5], [bo, yo + 4]])} fill="#14160a" />;
            })()}
          </g>
        );
      })}
      {/* hidung */}
      <polygon points={pts([[tx + 3, -14], [tx + 15, 26], [tx + 7, 31], [tx + 1, 28]])} fill={C.skinDk} opacity={0.6} />
      <path d={`M ${tx - 7},29 Q ${tx + 1},34 ${tx + 10},29`} stroke="#120f04" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* mulut */}
      {open > 0.12 ? (
        <g>
          <path d={mouthPath} fill="#240603" />
          <g clipPath={`url(#${id}-m)`}>
            <rect x={tx - mw} y={my - 4} width={mw * 2} height={Math.min(9, open * 16)} fill="#e9e2c0" />
            <ellipse cx={tx} cy={my + open * 24} rx={mw * 0.6} ry={open * 8} fill="#8a2a1c" />
          </g>
          <path d={mouthPath} stroke="#120f04" strokeWidth={2.6} fill="none" strokeLinejoin="round" />
        </g>
      ) : (
        <path d={mouthClosed} stroke="#120f04" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      )}
      {ex.jaw > 0.2 && (
        <g stroke="#2a2208" strokeWidth={3} opacity={ex.jaw * 0.6} strokeLinecap="round">
          <line x1={-42} y1={24} x2={-35} y2={42} /><line x1={42} y1={24} x2={36} y2={42} />
        </g>
      )}
      {/* cahaya tepi */}
      <polyline points="-46,-62 -54,-28 -50,8 -38,48 -16,72" fill="none" stroke={C.amber} strokeWidth={3.6} opacity={0.65} strokeLinejoin="round" />
      {/* topi lapangan / rambut */}
      {cap && (
        <g>
          <polygon points="-50,-50 -47,-90 -24,-106 24,-106 47,-90 50,-50" fill={`url(#${id}-c)`} />
          <polygon points="-51,-62 51,-62 50,-50 -50,-50" fill={C.oliveDk} opacity={0.9} />
          <polygon points="-54,-48 54,-48 48,-37 -48,-37" fill="#1a1608" />
          <line x1={-52} y1={-48} x2={52} y2={-48} stroke={C.amber} strokeWidth={2} opacity={0.5} />
          <polygon points={starPts(0, -79, 12, 5)} fill={C.gold} stroke="#6b5600" strokeWidth={1.5} />
          <polyline points="-47,-90 -24,-106 24,-106" fill="none" stroke={C.amber} strokeWidth={3} opacity={0.5} />
        </g>
      )}
      {hair && (
        <g>
          <polygon points="-52,-30 -50,-70 -26,-92 26,-92 50,-70 52,-30 40,-54 0,-62 -40,-54" fill="#9a9784" />
          <polygon points="0,-92 26,-92 50,-70 52,-30 40,-54 0,-62" fill="#55534a" />
        </g>
      )}
    </g>
  );
};

/* ───────────── SENAPAN (Arisaka tipe 99: kayu, baut, pita kuningan seperti pada referensi) ───────────── */
const Rifle: React.FC<{ id: string; x: number; y: number; rot?: number; s?: number; gleam?: number }> = ({ id, x, y, rot = 0, s = 1, gleam = -1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <defs>
      <HG id={`${id}-w`} x1={0} y1={-44} x2={0} y2={40} a={C.wood} b={C.woodDk} at={0.5} />
      <HG id={`${id}-s`} x1={0} y1={-46} x2={0} y2={-26} a={C.steelLit} b={C.steel} at={0.4} />
    </defs>
    <polygon points="0,-6 70,-32 214,-38 214,20 80,36 8,44" fill={`url(#${id}-w)`} />
    <polygon points="210,-34 480,-30 480,12 210,18" fill={`url(#${id}-w)`} />
    <polygon points="200,-46 700,-46 700,-30 200,-30" fill={`url(#${id}-s)`} />
    <rect x={150} y={-50} width={72} height={36} fill={C.steel} />
    <rect x={150} y={-50} width={72} height={8} fill={C.steelLit} opacity={0.7} />
    <line x1={180} y1={-50} x2={207} y2={-86} stroke={C.steel} strokeWidth={9} strokeLinecap="round" />
    <circle cx={210} cy={-90} r={10} fill={C.steelLit} />
    <rect x={352} y={-40} width={14} height={54} fill={C.brass} />
    <rect x={470} y={-40} width={14} height={54} fill={C.brass} />
    <rect x={600} y={-48} width={12} height={22} fill={C.brass} />
    <polygon points="688,-46 700,-46 694,-62" fill={C.steel} />
    <path d="M 122,18 Q 150,62 200,50 L 212,18" stroke={C.steel} strokeWidth={6} fill="none" />
    <polyline points="8,-4 70,-30 212,-36" fill="none" stroke={C.goldLit} strokeWidth={3} opacity={0.45} />
    <line x1={330} y1={14} x2={70} y2={38} stroke={C.leatherDk} strokeWidth={6} />
    {gleam >= 0 && (
      <polygon points={pts([[lerp(200, 700, gleam) - 22, -46], [lerp(200, 700, gleam) + 10, -46], [lerp(200, 700, gleam) - 2, -30], [lerp(200, 700, gleam) - 34, -30]])} fill="#fff6c8" opacity={0.85} />
    )}
  </g>
);

/* ───────────── RANGKA TOKOH: tinggi ±1000 satuan, kepala kecil, tungkai panjang, tangan besar (referensi proporsi) ───────────── */
type Pose = {
  head: V2; neck: V2; hip: V2; hw: number;
  shA: V2; elA: V2; haA: V2; shB: V2; elB: V2; haB: V2;
  knA: V2; anA: V2; toeA: V2; knB: V2; anB: V2; toeB: V2;
  tilt?: number; rifle?: { x: number; y: number; rot: number; s: number }; gripA?: number; gripB?: number;
};

const poseStand = (f: number): Pose => {
  const b = Math.sin(f / 22) * 3;
  return {
    head: [0, 100 + b], neck: [0, 200 + b], hip: [0, 490], hw: 48,
    shA: [-104, 225 + b], elA: [-124, 385], haA: [-130, 522],
    shB: [104, 225 + b], elB: [124, 385], haB: [130, 522],
    knA: [-52, 740], anA: [-56, 960], toeA: [-74, 992],
    knB: [52, 740], anB: [56, 960], toeB: [74, 992],
  };
};
/** hormat: lengan A terangkat ke topi (referensi: prajurit memberi hormat) */
const poseSalute = (f: number, k = 1): Pose => {
  const p = poseStand(f);
  return {
    ...p,
    elA: [lerp(-124, -212, k), lerp(385, 222, k)],
    haA: [lerp(-130, -64, k), lerp(522, 58, k)],
    elB: [128, 392], haB: [132, 528],
  };
};
/** berjalan berjingkat (menghadap kanan) */
const poseSneak = (f: number): Pose => {
  const ph = f / 13;
  const s1 = Math.sin(ph);
  const s2 = Math.sin(ph + Math.PI);
  const bob = -9 * Math.abs(Math.sin(ph));
  const hx = -8;
  const leg = (s: number) => {
    const lift = Math.max(0, s);
    const kn: V2 = [hx + 70 * s + 26, 738 - 28 * lift + bob];
    const an: V2 = [hx + 132 * s + 28, 958 - 62 * lift];
    return { kn, an, toe: [an[0] + 58, an[1] + 26 + 10 * lift] as V2 };
  };
  const A = leg(s1); const B = leg(s2);
  return {
    head: [40, 112 + bob], neck: [20, 208 + bob], hip: [hx, 492 + bob], hw: 34,
    shA: [-52, 236 + bob], elA: [-62, 405 + bob], haA: [62, 438 + bob],
    shB: [64, 226 + bob], elB: [150, 418 + bob], haB: [244, 352 + bob],
    knA: A.kn, anA: A.an, toeA: A.toe, knB: B.kn, anB: B.an, toeB: B.toe,
    tilt: 4, rifle: { x: -118, y: 526 + bob, rot: -25, s: 0.95 },
  };
};
/** berjongkok bersembunyi (menghadap kanan) */
const poseCrouch = (f: number): Pose => {
  const b = Math.sin(f / 20) * 3;
  return {
    head: [96, 290 + b], neck: [70, 352 + b], hip: [-20, 650], hw: 34,
    shA: [28, 374 + b], elA: [70, 520], haA: [160, 548],
    shB: [100, 366 + b], elB: [170, 500], haB: [250, 470],
    knA: [104, 800], anA: [44, 972], toeA: [96, 992],
    knB: [66, 812], anB: [4, 978], toeB: [56, 996],
    tilt: 10, rifle: { x: -20, y: 590, rot: -18, s: 0.9 },
  };
};
/** berjalan menghadap kamera (komandan) */
const poseWalk = (f: number): Pose => {
  const p = poseStand(f);
  const ph = f / 11;
  const a = Math.sin(ph); const c = Math.sin(ph + Math.PI);
  const up = (v: number) => Math.max(0, v);
  return {
    ...p,
    hip: [0, 490 - 6 * Math.abs(a)],
    knA: [-52, 740 - 40 * up(a)], anA: [-56, 960 - 60 * up(a)], toeA: [-74, 992 - 60 * up(a)],
    knB: [52, 740 - 40 * up(c)], anB: [56, 960 - 60 * up(c)], toeB: [74, 992 - 60 * up(c)],
    elA: [-124 + 8 * c, 385], haA: [-130 + 10 * c, 522 - 14 * a],
    elB: [124 + 8 * a, 385], haB: [130 + 10 * a, 522 - 14 * c],
  };
};
/** membaca dokumen di depan dada */
const poseRead = (f: number): Pose => {
  const p = poseStand(f);
  return { ...p, elA: [-118, 392], haA: [-46, 326], elB: [118, 392], haB: [46, 326] };
};
/** berdiri tegak, senapan bertumpu di tanah */
const poseAttention = (f: number): Pose => {
  const p = poseStand(f);
  return { ...p, elB: [150, 392], haB: [150, 540], rifle: { x: 158, y: 992, rot: -90, s: 0.95 } };
};

const ang = (a: V2, b: V2) => (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;

const Figure: React.FC<{
  id: string; x: number; y: number; s?: number; pose: Pose; expr?: string; turn?: number; mouth?: number; look?: V2;
  blink?: number; outfit?: "uniform" | "coat"; worn?: number; glove?: boolean; dark?: number; age?: number;
  front?: React.ReactNode; hideCap?: boolean;
}> = ({ id, x, y, s = 1, pose: P, expr = "calm", turn = 0, mouth = 0, look = [0, 0], blink = 0, outfit = "uniform", worn = 0, glove = false, dark = 1, age = 0, front, hideCap }) => {
  const uni = outfit === "uniform";
  const cloth = uni ? { lit: worn > 0.3 ? "#575a1a" : C.olive, shade: C.oliveDk } : { lit: "#4e4d4c", shade: "#18181b" };
  const pant = uni ? { lit: worn > 0.3 ? "#575a1a" : C.olive, shade: C.oliveDk } : { lit: "#6d6652", shade: "#2a271d" };
  const bootc = uni ? { lit: "#272a1c", shade: "#050605" } : { lit: "#33271c", shade: "#0b0705" };
  const skin = { lit: C.skinLit, shade: C.skinDk };
  const hand = glove ? { lit: C.white, shade: "#8b8869" } : skin;
  const mx = (P.shA[0] + P.shB[0]) / 2;
  const shy = (P.shA[1] + P.shB[1]) / 2;
  const halfW = (P.shB[0] - P.shA[0]) / 2;
  const wy = P.hip[1] - 20;
  const wA: V2 = [P.hip[0] - P.hw * 1.2, wy];
  const wB: V2 = [P.hip[0] + P.hw * 1.2, wy];
  const hipA: V2 = [P.hip[0] - P.hw * 0.9, P.hip[1] + 6];
  const hipB: V2 = [P.hip[0] + P.hw * 0.9, P.hip[1] + 6];
  const armC = cloth;
  const bandC = worn > 0.4 ? "#cfc8a4" : C.white;
  const bandRed = worn > 0.4 ? "#8c2a1e" : "#c4281c";
  const bc: V2 = [lerp(P.shB[0], P.elB[0], 0.4), lerp(P.shB[1], P.elB[1], 0.4)];
  const rifleEl = P.rifle ? (
    <Rifle id={`${id}-rf`} x={P.rifle.x} y={P.rifle.y} rot={P.rifle.rot} s={P.rifle.s} />
  ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: dark === 1 ? undefined : `brightness(${dark})` }}>
      <g>
        {/* kaki */}
        <Limb id={`${id}-tA`} a={hipA} b={P.knA} w1={112} w2={78} lit={pant.lit} shade={pant.shade} />
        <Limb id={`${id}-tB`} a={hipB} b={P.knB} w1={112} w2={78} lit={pant.lit} shade={pant.shade} />
        <Limb id={`${id}-cA`} a={P.knA} b={P.anA} w1={70} w2={56} lit={bootc.lit} shade={bootc.shade} />
        <Limb id={`${id}-cB`} a={P.knB} b={P.anB} w1={70} w2={56} lit={bootc.lit} shade={bootc.shade} />
        <Limb id={`${id}-fA`} a={P.anA} b={P.toeA} w1={60} w2={42} lit={bootc.lit} shade={bootc.shade} />
        <Limb id={`${id}-fB`} a={P.anB} b={P.toeB} w1={60} w2={42} lit={bootc.lit} shade={bootc.shade} />
        {/* leher */}
        <polygon points={pts([[P.neck[0] - 24, P.head[1] + 50], [P.neck[0] + 24, P.head[1] + 50], [P.neck[0] + 34, P.neck[1] + 28], [P.neck[0] - 34, P.neck[1] + 28]])} fill={C.skinMid} />
        <polygon points={pts([[P.neck[0] + 4, P.head[1] + 50], [P.neck[0] + 24, P.head[1] + 50], [P.neck[0] + 34, P.neck[1] + 28], [P.neck[0] + 4, P.neck[1] + 28]])} fill={C.skinDk} />
        {/* tunik */}
        <defs><HG id={`${id}-tor`} x1={P.shA[0]} y1={0} x2={P.shB[0]} y2={0} a={cloth.lit} b={cloth.shade} at={0.56} /></defs>
        <polygon points={pts([[P.shA[0] - 14, P.shA[1] - 6], [P.shB[0] + 14, P.shB[1] - 6], [wB[0] + 10, wy + 4], [P.hip[0] + P.hw * 1.35, P.hip[1] + 96], [P.hip[0] - P.hw * 1.35, P.hip[1] + 96], [wA[0] - 10, wy + 4]])} fill={`url(#${id}-tor)`} />
        <polyline points={pts([[P.shA[0] - 14, P.shA[1] - 6], [wA[0] - 10, wy + 4], [P.hip[0] - P.hw * 1.35, P.hip[1] + 96]])} fill="none" stroke={C.amber} strokeWidth={3} opacity={0.4} />
        {uni && (
          <g>
            {/* kerah + tanda merah */}
            <polygon points={pts([[P.neck[0] - 40, P.neck[1] - 4], [P.neck[0] - 14, P.neck[1] + 22], [P.neck[0] - 50, P.neck[1] + 24]])} fill={C.oliveDk} />
            <polygon points={pts([[P.neck[0] + 40, P.neck[1] - 4], [P.neck[0] + 14, P.neck[1] + 22], [P.neck[0] + 50, P.neck[1] + 24]])} fill={C.oliveDk} />
            <rect x={P.neck[0] - 56} y={P.neck[1] + 6} width={26} height={19} fill={C.crimson} stroke={C.gold} strokeWidth={2} />
            <rect x={P.neck[0] + 30} y={P.neck[1] + 6} width={26} height={19} fill="#4c0a06" stroke={C.gold} strokeWidth={2} />
            {/* saku dada */}
            {[-1, 1].map((sg) => (
              <g key={sg}>
                <polygon points={pts([[mx + sg * halfW * 0.5 - 22, shy + 62], [mx + sg * halfW * 0.5 + 22, shy + 62], [mx + sg * halfW * 0.5 + 22, shy + 112], [mx + sg * halfW * 0.5, shy + 124], [mx + sg * halfW * 0.5 - 22, shy + 112]])} fill={sg < 0 ? C.oliveLit : C.oliveDk} opacity={0.9} stroke={C.oliveDk} strokeWidth={2} />
                <circle cx={mx + sg * halfW * 0.5} cy={shy + 100} r={5} fill={C.gold} />
              </g>
            ))}
            {[0, 1, 2, 3].map((i) => <circle key={i} cx={mx} cy={shy + 72 + i * 46} r={5.5} fill={C.gold} />)}
            {/* tali silang kulit */}
            <line x1={P.shA[0] + 22} y1={P.shA[1] + 8} x2={wB[0] - 6} y2={wy} stroke={C.leatherDk} strokeWidth={21} />
            <line x1={P.shA[0] + 22} y1={P.shA[1] + 8} x2={wB[0] - 6} y2={wy} stroke={C.leather} strokeWidth={14} />
            <line x1={P.shB[0] - 22} y1={P.shB[1] + 8} x2={wA[0] + 6} y2={wy} stroke={C.leatherDk} strokeWidth={21} />
            <line x1={P.shB[0] - 22} y1={P.shB[1] + 8} x2={wA[0] + 6} y2={wy} stroke={C.leather} strokeWidth={14} opacity={0.85} />
            {/* sabuk */}
            <rect x={wA[0] - 12} y={wy - 8} width={wB[0] - wA[0] + 24} height={26} fill={C.leather} stroke={C.leatherDk} strokeWidth={3} />
            <rect x={P.hip[0] - 14} y={wy - 9} width={28} height={28} fill={C.brass} stroke="#6b5600" strokeWidth={2} />
            {[-1, 1].map((sg) => <rect key={sg} x={P.hip[0] + sg * P.hw * 0.72 - 20} y={wy - 18} width={38} height={44} rx={5} fill={C.leather} stroke={C.leatherDk} strokeWidth={3} />)}
          </g>
        )}
        {!uni && (
          <g>
            <polygon points={pts([[P.neck[0] - 30, P.neck[1] + 8], [P.neck[0], P.neck[1] + 70], [P.neck[0] + 30, P.neck[1] + 8]])} fill="#cfc8b0" />
            <line x1={P.neck[0]} y1={P.neck[1] + 70} x2={P.neck[0]} y2={wy + 90} stroke="#0d0d10" strokeWidth={5} />
            {[0, 1, 2].map((i) => <circle key={i} cx={P.neck[0] + 8} cy={P.neck[1] + 110 + i * 70} r={5} fill="#0d0d10" />)}
          </g>
        )}
        {/* tambalan & noda: seragam lapuk */}
        {worn > 0 && (
          <g opacity={clamp(worn * 1.3)}>
            <polygon points={pts([[mx - 70, shy + 150], [mx - 20, shy + 140], [mx - 14, shy + 200], [mx - 66, shy + 210]])} fill="#3d4714" stroke="#1c2008" strokeWidth={2} strokeDasharray="6 5" />
            <polygon points={pts([[mx + 30, shy + 210], [mx + 86, shy + 204], [mx + 90, shy + 262], [mx + 34, shy + 270]])} fill="#6b5a22" stroke="#2a2208" strokeWidth={2} strokeDasharray="6 5" />
            <polygon points={pts([[P.hip[0] - 80, P.hip[1] + 96], [P.hip[0] - 60, P.hip[1] + 70], [P.hip[0] - 40, P.hip[1] + 100], [P.hip[0] - 14, P.hip[1] + 72], [P.hip[0] + 10, P.hip[1] + 100], [P.hip[0] + 36, P.hip[1] + 70], [P.hip[0] + 60, P.hip[1] + 100], [P.hip[0] + 84, P.hip[1] + 76], [P.hip[0] + 90, P.hip[1] + 110], [P.hip[0] - 90, P.hip[1] + 110]])} fill={C.oliveDk} />
            <polygon points={pts([[P.knA[0] - 30, P.knA[1] - 30], [P.knA[0] + 28, P.knA[1] - 34], [P.knA[0] + 26, P.knA[1] + 20], [P.knA[0] - 28, P.knA[1] + 24]])} fill="#3d4714" stroke="#1c2008" strokeWidth={2} strokeDasharray="6 5" />
            <rect x={P.hip[0] - 120} y={P.hip[1] + 30} width={240} height={110} fill="#1b1204" opacity={0.28} />
          </g>
        )}
      </g>
      <Head id={`${id}-h`} x={P.head[0]} y={P.head[1]} turn={turn} tilt={P.tilt ?? 0} expr={expr} mouth={mouth} look={look} blink={blink} cap={uni && !hideCap} hair={!uni} age={age} />
      {rifleEl}
      {/* lengan */}
      <Limb id={`${id}-uA`} a={P.shA} b={P.elA} w1={62} w2={50} lit={armC.lit} shade={armC.shade} />
      <Limb id={`${id}-aA`} a={P.elA} b={P.haA} w1={50} w2={36} lit={armC.lit} shade={armC.shade} />
      <Limb id={`${id}-uB`} a={P.shB} b={P.elB} w1={62} w2={50} lit={armC.lit} shade={armC.shade} />
      {uni && (
        <g transform={`translate(${bc[0]} ${bc[1]}) rotate(${ang(P.shB, P.elB)})`}>
          <rect x={-31} y={-20} width={62} height={40} fill={bandC} stroke="#9c9577" strokeWidth={2} />
          <circle cx={0} cy={0} r={13} fill={bandRed} />
        </g>
      )}
      <Limb id={`${id}-aB`} a={P.elB} b={P.haB} w1={50} w2={36} lit={armC.lit} shade={armC.shade} />
      <Hand id={`${id}-hA`} x={P.haA[0]} y={P.haA[1]} rot={ang(P.elA, P.haA)} s={1.18} lit={hand.lit} shade={hand.shade} grip={P.gripA ?? (P.rifle ? 1 : 0.15)} />
      <Hand id={`${id}-hB`} x={P.haB[0]} y={P.haB[1]} rot={ang(P.elB, P.haB)} s={1.18} lit={hand.lit} shade={hand.shade} grip={P.gripB ?? (P.rifle ? 1 : 0.15)} />
      {front}
    </g>
  );
};

/** lengan berbaju + manset + tangan; b = pergelangan, jari menuju arah a→b */
const ArmHand: React.FC<{ id: string; a: V2; b: V2; w1?: number; w2?: number; s?: number; grip?: number; glove?: boolean }> = ({
  id, a, b, w1 = 140, w2 = 96, s = 2, grip = 0.5, glove = false,
}) => {
  const m = mix2(a, b, 0.82); const m2 = mix2(a, b, 0.94);
  return (
    <g>
      <Limb id={`${id}-s`} a={a} b={m} w1={w1} w2={w2 * 1.06} lit="#575a1a" shade={C.oliveDk} />
      {[0.42, 0.56, 0.7].map((t, i) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const dx = (b[0] - a[0]) / L; const dy = (b[1] - a[1]) / L;
        const p = mix2(a, b, t); const wd = lerp(w1, w2, t) * 0.3;
        return <line key={i} x1={p[0] - dy * wd} y1={p[1] + dx * wd} x2={p[0] + dy * wd + dx * 16} y2={p[1] - dx * wd + dy * 16} stroke="#12170a" strokeWidth={5} strokeLinecap="round" opacity={0.42} />;
      })}
      <Limb id={`${id}-c`} a={m} b={m2} w1={w2 * 1.14} w2={w2 * 1.04} lit="#3b4012" shade="#171b08" />
      <Limb id={`${id}-w`} a={m2} b={b} w1={w2 * 0.74} w2={w2 * 0.66} lit={glove ? C.white : C.skinLit} shade={glove ? "#8b8869" : C.skinDk} />
      <Hand id={`${id}-h`} x={b[0]} y={b[1]} rot={ang(a, b)} s={s} lit={glove ? C.white : C.skinLit} shade={glove ? "#8b8869" : C.skinDk} grip={grip} />
    </g>
  );
};

/* ═════════════════════ KAMERA, LAPISAN, SCENE ═════════════════════ */
const OV = 8; // frame tumpang-tindih antar-scene (cross-fade)

/** lapisan dengan parallax (d kecil = jauh, d besar = dekat) */
const Layer: React.FC<{ d?: number; blur?: number; children: React.ReactNode; origin?: string; style?: React.CSSProperties }> = ({
  d = 1, blur = 0, children, origin = "50% 55%", style,
}) => {
  const c = useContext(CamCtx);
  const sc = 1 + c.zoom * c.p * d;
  const tx = c.panX * c.p * d + Math.sin(c.f * 0.37 + d * 3) * c.shake * d;
  const ty = c.panY * c.p * d + Math.cos(c.f * 0.29 + d * 5) * c.shake * d;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translate(${tx}px,${ty}px) scale(${sc})`, transformOrigin: origin, filter: blur ? `blur(${blur}px)` : undefined, ...style }}>
      {children}
    </div>
  );
};
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>
);

/** Scene: Sequence + fade masuk (cross-fade) + kamera dorong-masuk */
const SceneBox: React.FC<{
  a: number; b: number; zoom?: number; panX?: number; panY?: number; shake?: number; first?: boolean;
  children: (f: number, t: number, dur: number) => React.ReactNode;
}> = ({ a, b, zoom = 0.1, panX = 0, panY = 0, shake = 1.2, first, children }) => {
  const from = sec(a);
  const dur = sec(b) - from + OV;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <SceneInner dur={dur - OV} zoom={zoom} panX={panX} panY={panY} shake={shake} first={first}>{children}</SceneInner>
    </Sequence>
  );
};
const SceneInner: React.FC<{
  dur: number; zoom: number; panX: number; panY: number; shake: number; first?: boolean;
  children: (f: number, t: number, dur: number) => React.ReactNode;
}> = ({ dur, zoom, panX, panY, shake, first, children }) => {
  const f = useCurrentFrame();
  const p = clamp(f / Math.max(1, dur));
  const op = first ? interpolate(f, [0, 12], [0.55, 1], { extrapolateRight: "clamp" }) : interpolate(f, [0, OV], [0, 1], { extrapolateRight: "clamp" });
  return (
    <CamCtx.Provider value={{ p: Easing.inOut(Easing.quad)(p), zoom, panX, panY, shake, f }}>
      <AbsoluteFill style={{ opacity: op, overflow: "hidden", backgroundColor: C.ink }}>{children(f, f / FPS, dur)}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

/* ═════════════════════ HUTAN ═════════════════════ */
type Mood = "day" | "dawn" | "night" | "red";
const MOODS: Record<Mood, { sky: [string, string, string]; far: string; mid: string; near: string; lit: string; fog: string; glow: string }> = {
  day: { sky: ["#06120a", "#17361a", "#3a5a1c"], far: "#1d3f1f", mid: "#10281a", near: "#06100a", lit: "rgba(227,185,9,.30)", fog: "rgba(160,180,70,.18)", glow: "#e3b909" },
  dawn: { sky: ["#1a0c06", "#6a3a0c", "#e3a21a"], far: "#4a3a14", mid: "#2a2410", near: "#0c0a04", lit: "rgba(255,200,60,.38)", fog: "rgba(255,190,90,.20)", glow: "#ffcf4a" },
  night: { sky: ["#02060f", "#0a1938", "#16305f"], far: "#0e2038", mid: "#081528", near: "#030812", lit: "rgba(120,170,255,.18)", fog: "rgba(110,150,230,.14)", glow: "#7fa8ff" },
  red: { sky: ["#120303", "#3a0c08", "#6a1a0c"], far: "#2a1a10", mid: "#1a0e08", near: "#080302", lit: "rgba(255,120,40,.25)", fog: "rgba(200,70,30,.18)", glow: "#ff6a2a" },
};

const Trunks: React.FC<{ seed: number; n: number; color: string; lit: string; wMin: number; wMax: number; scroll?: number; f?: number }> = ({
  seed, n, color, lit, wMin, wMax, scroll = 0, f = 0,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const w = lerp(wMin, wMax, R(seed, i * 3 + 1));
      const span = W + 360;
      const x0 = R(seed, i * 3) * span - 180;
      const x = ((x0 - f * scroll) % span + span) % span - 180;
      const lean = (R(seed, i * 3 + 2) - 0.5) * 70;
      const poly: V2[] = [[x - w / 2, -60], [x + w / 2, -60], [x + w / 2 + lean, H + 60], [x - w / 2 + lean, H + 60]];
      const strip: V2[] = [[x - w / 2, -60], [x - w / 2 + w * 0.3, -60], [x - w / 2 + w * 0.3 + lean, H + 60], [x - w / 2 + lean, H + 60]];
      return (
        <g key={i}>
          <polygon points={pts(poly)} fill={color} />
          <polygon points={pts(strip)} fill={lit} />
        </g>
      );
    })}
  </g>
);

/** pelepah palem/pakis bersudut */
const Frond: React.FC<{ x: number; y: number; len: number; angle: number; droop?: number; color: string; lit: string; n?: number; lw?: number; sway?: number; f?: number; seed?: number }> = ({
  x, y, len, angle, droop = 0.5, color, lit, n = 13, lw = 120, sway = 5, f = 0, seed = 0,
}) => {
  const a = rad(angle + Math.sin(f / 24 + seed) * sway);
  const stem = (t: number): V2 => [x + Math.cos(a) * len * t, y + Math.sin(a) * len * t + droop * len * t * t];
  const out: React.ReactNode[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const p = stem(t); const q = stem(t + 0.03);
    const tx = q[0] - p[0]; const ty = q[1] - p[1]; const tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl; const uy = ty / tl;
    for (const sg of [-1, 1]) {
      const nx = -uy * sg; const ny = ux * sg;
      const L = lw * (1 - t * 0.55) * (0.8 + 0.4 * R(seed, i + 7));
      const tip: V2 = [p[0] + nx * L + ux * L * 0.55, p[1] + ny * L + uy * L * 0.55 + L * 0.35];
      out.push(
        <polygon key={`${i}${sg}`} points={pts([[p[0] - ux * 9, p[1] - uy * 9], [p[0] + ux * 9, p[1] + uy * 9], tip])} fill={sg < 0 ? lit : color} />,
      );
    }
  }
  const pa = stem(0); const pb = stem(1);
  return (
    <g>
      <polyline points={pts(Array.from({ length: 9 }, (_, i) => stem(i / 8)))} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      {out}
      <circle cx={pa[0]} cy={pa[1]} r={6} fill={color} /><circle cx={pb[0]} cy={pb[1]} r={4} fill={color} />
    </g>
  );
};

const Shafts: React.FC<{ f: number; color: string; n?: number; seed?: number }> = ({ f, color, n = 4, seed = 3 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const x = 120 + R(seed, i) * (W - 160) + Math.sin(f / 70 + i) * 26;
      const w = 60 + R(seed, i + 9) * 110;
      const op = 0.35 + 0.25 * Math.sin(f / 38 + i * 2);
      return <polygon key={i} points={pts([[x, -40], [x + w, -40], [x + w + 330, H * 0.82], [x + 150, H * 0.82]])} fill={color} opacity={op * 0.6} />;
    })}
  </g>
);

const Dust: React.FC<{ f: number; n?: number; color?: string; seed?: number; rise?: number }> = ({ f, n = 46, color = "#ffe07a", seed = 5, rise = 0.5 }) => (
  <Svg>
    {Array.from({ length: n }, (_, i) => {
      const r = 1.4 + R(seed, i + 40) * 3.4;
      const x = R(seed, i) * W + Math.sin(f / (40 + i * 2) + i) * 40;
      const y = (((R(seed, i + 20) * H - f * (rise + R(seed, i + 60) * 0.9)) % H) + H) % H;
      const o = (0.25 + 0.55 * R(seed, i + 80)) * (0.6 + 0.4 * Math.sin(f / 14 + i));
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={o} />;
    })}
  </Svg>
);

const Fog: React.FC<{ f: number; color: string; y?: number; op?: number }> = ({ f, color, y = 1100, op = 1 }) => (
  <Svg>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((f * (0.5 + i * 0.3) + i * 500) % (W + 900)) - 450} cy={y + i * 70 - 120} rx={620} ry={110 + i * 30} fill={color} opacity={op * (0.7 - i * 0.12)} style={{ filter: "blur(40px)" }} />
    ))}
  </Svg>
);

/** hutan berlapis: langit, batang jauh/tengah, berkas cahaya, tanah, pelepah depan */
const Jungle: React.FC<{
  f: number; mood?: Mood; seed?: number; scroll?: number; glow?: { x: number; y: number; r: number; a?: number } | null;
  shafts?: number; ground?: boolean; fronds?: boolean; fog?: boolean; density?: number; mid?: React.ReactNode;
}> = ({ f, mood = "day", seed = 1, scroll = 0, glow = { x: 700, y: 360, r: 520, a: 0.55 }, shafts = 4, ground = true, fronds = true, fog = true, density = 1, mid }) => {
  const M = MOODS[mood];
  return (
    <>
      <Layer d={0.15}>
        <Svg>
          <defs>
            <linearGradient id={`sky${seed}${mood}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={M.sky[0]} /><stop offset="0.5" stopColor={M.sky[1]} /><stop offset="1" stopColor={M.sky[2]} />
            </linearGradient>
            <radialGradient id={`gl${seed}${mood}`}>
              <stop offset="0" stopColor={M.glow} stopOpacity={glow ? glow.a ?? 0.5 : 0} /><stop offset="1" stopColor={M.glow} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={`url(#sky${seed}${mood})`} />
          {glow && <circle cx={glow.x} cy={glow.y} r={glow.r} fill={`url(#gl${seed}${mood})`} />}
        </Svg>
      </Layer>
      <Layer d={0.3} blur={5}><Svg><Trunks seed={seed + 10} n={Math.round(9 * density)} color={M.far} lit={M.lit} wMin={40} wMax={110} scroll={scroll * 0.35} f={f} /></Svg></Layer>
      <Layer d={0.45}><Svg><Shafts f={f} color={M.lit} n={shafts} seed={seed} /></Svg></Layer>
      <Layer d={0.6} blur={2}><Svg><Trunks seed={seed + 20} n={Math.round(6 * density)} color={M.mid} lit={M.lit} wMin={80} wMax={190} scroll={scroll * 0.7} f={f} /></Svg></Layer>
      {fog && <Layer d={0.7}><Fog f={f} color={M.fog} y={1050} /></Layer>}
      {mid && <Layer d={0.8}>{mid}</Layer>}
      {ground && (
        <Layer d={0.9}>
          <Svg>
            <polygon points={pts([[-60, 1360], [260, 1250], [620, 1300], [900, 1240], [1140, 1300], [1140, 1980], [-60, 1980]])} fill={M.near} />
            <polygon points={pts([[-60, 1360], [260, 1250], [330, 1262], [-60, 1400]])} fill={M.lit} />
            {Array.from({ length: 9 }, (_, i) => (
              <Frond key={i} x={-40 + i * 140} y={1330 + R(seed, i) * 60} len={180 + R(seed, i + 3) * 120} angle={-60 - R(seed, i + 8) * 60} droop={0.2} color={M.near} lit={M.mid} n={8} lw={70} f={f} seed={i} sway={3} />
            ))}
          </Svg>
        </Layer>
      )}
      {fronds && (
        <Layer d={1.5} blur={3}>
          <Svg>
            <Frond x={-60} y={-30} len={640} angle={58} droop={0.55} color={M.near} lit={M.mid} lw={190} n={13} f={f} seed={seed} sway={4} />
            <Frond x={W + 60} y={-30} len={620} angle={122} droop={0.55} color={M.near} lit={M.mid} lw={190} n={13} f={f} seed={seed + 4} sway={4} />
            <Frond x={-80} y={H * 0.78} len={520} angle={-28} droop={0.1} color={M.near} lit={M.far} lw={170} n={11} f={f} seed={seed + 2} sway={3} />
            <Frond x={W + 80} y={H * 0.74} len={540} angle={208} droop={0.1} color={M.near} lit={M.far} lw={170} n={11} f={f} seed={seed + 6} sway={3} />
          </Svg>
        </Layer>
      )}
    </>
  );
};

/* ═════════════════════ PASCA (vignette, butiran film) & TEKS ═════════════════════ */
const Post: React.FC<{ g: number }> = ({ g }) => {
  const pulse = 0.5 + 0.5 * speaking(g) * 0.4;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 40%, rgba(2,6,2,${0.5 + pulse * 0.1}) 78%, rgba(0,2,0,.92) 100%)`, pointerEvents: "none" }} />
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.16 }}>
        <svg width={W} height={H}>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={Math.floor(g / 2) % 9} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width={W} height={H} filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

const Subtitle: React.FC<{ g: number }> = ({ g }) => {
  const t = g / FPS;
  const cue = SUBS.find((c) => t >= c.a && t < c.b);
  if (!cue) return null;
  const fa = clamp((t - cue.a) / 0.18);
  const fo = clamp((cue.b - t) / 0.14);
  return (
    <div style={{ position: "absolute", left: 0, top: 1262, width: W, height: 220, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 110px", boxSizing: "border-box", opacity: Math.min(fa, fo), transform: `translateY(${(1 - fa) * 14}px)` }}>
      <div style={{ fontFamily: FONT_B, fontWeight: 800, fontSize: 52, lineHeight: 1.22, textAlign: "center", color: "#fff6d8", WebkitTextStroke: "9px #060a04", paintOrder: "stroke fill", textShadow: "0 4px 18px rgba(0,0,0,.85)", ...({ textWrap: "balance" } as unknown as React.CSSProperties) }}>
        {cue.t}
      </div>
    </div>
  );
};

/** teks kunci besar (Impact), muncul dengan "pop" */
const Big: React.FC<{ text: string; f: number; a?: number; y: number; size?: number; color?: string; sub?: string; track?: number; rot?: number; out?: number }> = ({
  text, f, a = 0, y, size = 150, color = "#fff0a0", track = 4, rot = 0, out,
}) => {
  const k = pr(f, a, a + 12, eback);
  const o = clamp((f - a) / 6) * (out === undefined ? 1 : 1 - clamp((f - out) / 8));
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: W, boxSizing: "border-box", padding: "0 40px", textAlign: "center", opacity: o, transform: `scale(${0.7 + 0.3 * k}) rotate(${rot}deg)`, fontFamily: FONT_H, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: track, color, WebkitTextStroke: "7px #1a1204", paintOrder: "stroke fill", textShadow: `0 0 46px ${color}99, 0 8px 0 #000a`, textTransform: "uppercase" }}>
      <div style={{ position: "absolute", left: "6%", width: "88%", top: -size * 0.3, height: size * 1.6, background: "radial-gradient(ellipse at center, rgba(0,0,0,.62), rgba(0,0,0,0) 72%)", zIndex: -1 }} />
      {text}
    </div>
  );
};

/** tanah datar tempat tokoh berpijak */
const Ground: React.FC<{ y: number; f?: number; color?: string; lit?: string; scroll?: number }> = ({ y, f = 0, color = "#060f08", lit = "rgba(227,185,9,.28)", scroll = 0 }) => (
  <g>
    <polygon points={pts([[-80, y + 6], [W + 80, y - 4], [W + 80, H + 80], [-80, H + 80]])} fill={color} />
    <polygon points={pts([[-80, y + 6], [W + 80, y - 4], [W + 80, y + 8], [-80, y + 18]])} fill={lit} />
    {Array.from({ length: 16 }, (_, i) => {
      const span = W + 200;
      const x = ((R(77, i) * span - f * scroll) % span + span) % span - 100;
      const h = 30 + R(78, i) * 50;
      return <polygon key={i} points={pts([[x - 12, y + 12], [x, y + 12 - h], [x + 12, y + 12]])} fill={color} />;
    })}
  </g>
);
const blinkAt = (f: number, per: number, off = 0) => {
  const m = (f + off) % per;
  return m < 6 ? Math.sin((m / 6) * Math.PI) : 0;
};

/** cap kotak (stempel) */
const Stamp: React.FC<{ text: string; f: number; a: number; y: number; size?: number; color?: string; rot?: number }> = ({ text, f, a, y, size = 96, color = "#ff5a3c", rot = -7 }) => {
  const k = pr(f, a, a + 7, eback);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: W, textAlign: "center", opacity: clamp((f - a) / 3) }}>
      <div style={{ display: "inline-block", transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * k})`, border: `10px solid ${color}`, padding: "6px 30px", fontFamily: FONT_H, fontSize: size, letterSpacing: 4, color, background: "rgba(20,4,2,.6)", boxShadow: `0 0 40px ${color}77`, textTransform: "uppercase", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

/* ═════════════════════ PROPERTI ═════════════════════ */

/** Selebaran sekutu 1945 — ditiru dari referensi: "I SURRENDER" (kanan) dan "I CEASE RESISTANCE" (kiri) */
const Leaflet: React.FC<{ kind: "surrender" | "cease"; w?: number }> = ({ kind, w = 430 }) => {
  const blue = "#2d6a96";
  const red = "#d8402f";
  const bars = (x: number, y: number, n: number, len: number, gap = 17) =>
    Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={len - (i % 3) * 22} height={5} fill={blue} opacity={0.75} />);
  return (
    <svg width={w} height={(w * 620) / 430} viewBox="0 0 430 620" style={{ display: "block", overflow: "visible" }}>
      <rect x={0} y={0} width={430} height={620} fill="#e6d3a8" stroke="#b49a66" strokeWidth={3} />
      <polygon points="0,300 430,310 430,330 0,322" fill="#000" opacity={0.06} />
      <line x1={215} y1={0} x2={215} y2={620} stroke="#000" opacity={0.07} strokeWidth={3} />
      {kind === "surrender" ? (
        <g>
          <rect x={0} y={0} width={44} height={620} fill={blue} />
          {bars(80, 18, 3, 300, 14)}
          <g transform="rotate(-10 200 150)">
            <text x={96} y={178} fontFamily={FONT_H} fontSize={150} fill={red} fontStyle="italic">I</text>
            <text x={70} y={268} fontFamily={FONT_H} fontSize={86} fill={red} fontStyle="italic" textLength={330} lengthAdjust="spacingAndGlyphs">SURRENDER</text>
          </g>
          <rect x={86} y={318} width={308} height={124} fill="none" stroke={blue} strokeWidth={10} />
          {["ATTENTION", "AMERICAN", "SOLDIERS"].map((t, i) => (
            <text key={t} x={240} y={360 + i * 32} textAnchor="middle" fontFamily={FONT_B} fontWeight={700} fontSize={28} fill={red} textLength={200} lengthAdjust="spacingAndGlyphs">{t}</text>
          ))}
          {bars(90, 468, 4, 290, 15)}
          <text x={90} y={560} fontFamily={FONT_B} fontWeight={800} fontSize={25} fill={blue} textLength={290} lengthAdjust="spacingAndGlyphs">COMMISSIONED OFFICER</text>
          <rect x={90} y={567} width={290} height={3} fill={blue} />
          <rect x={210} y={596} width={170} height={5} fill={blue} opacity={0.6} />
        </g>
      ) : (
        <g>
          <rect x={0} y={0} width={26} height={620} fill={red} />
          <rect x={52} y={0} width={36} height={620} fill={blue} />
          <text x={110} y={50} fontFamily={FONT_B} fontWeight={800} fontSize={24} fill={blue} textLength={300} lengthAdjust="spacingAndGlyphs">ATTENTION AMERICAN SOLDIERS!</text>
          <g transform="rotate(-9 220 150)">
            <text x={108} y={150} fontFamily={FONT_H} fontSize={92} fill={red} fontStyle="italic" textLength={290} lengthAdjust="spacingAndGlyphs">I CEASE</text>
            <text x={96} y={232} fontFamily={FONT_H} fontSize={74} fill={red} fontStyle="italic" textLength={320} lengthAdjust="spacingAndGlyphs">RESISTANCE</text>
          </g>
          {bars(108, 292, 5, 290, 15)}
          <rect x={108} y={402} width={170} height={170} fill={blue} />
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={0.85}>
              <circle cx={140 + i * 52} cy={470} r={17} fill="#9fc3df" />
              <path d={`M ${116 + i * 52},560 Q ${140 + i * 52},486 ${164 + i * 52},560 Z`} fill="#9fc3df" />
            </g>
          ))}
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={304 + i * 18} y={402} width={5} height={150 - (i % 2) * 24} fill={blue} opacity={0.8} />)}
        </g>
      )}
    </svg>
  );
};

/** peta skematik Filipina (ditiru dari referensi); satuan 730 × 649 */
const LAND: string[] = [
  "M 392,14 L 428,22 L 452,52 L 460,92 L 446,128 L 436,160 L 428,186 L 448,208 L 470,226 L 498,232 L 522,250 L 516,266 L 494,262 L 478,278 L 458,272 L 440,258 L 414,244 L 386,240 L 362,236 L 340,226 L 330,204 L 336,176 L 326,148 L 318,116 L 330,84 L 352,52 L 372,28 Z",
  "M 346,276 L 372,272 L 386,296 L 378,330 L 356,334 L 342,310 Z",
  "M 306,350 L 316,352 L 296,396 L 262,430 L 222,466 L 196,482 L 190,472 L 226,440 L 262,402 L 292,362 Z",
  "M 402,368 L 432,366 L 442,392 L 424,408 L 404,400 Z",
  "M 452,384 L 470,396 L 476,432 L 458,442 L 446,412 Z",
  "M 484,380 L 492,382 L 484,430 L 478,428 Z",
  "M 510,300 L 540,310 L 546,346 L 530,380 L 514,360 L 506,330 Z",
  "M 440,490 L 480,470 L 524,466 L 560,452 L 600,470 L 612,520 L 590,572 L 552,590 L 520,560 L 480,548 L 448,540 L 432,520 Z",
  "M 420,520 L 440,508 L 446,540 L 410,560 L 396,552 Z",
  "M 520,330 L 548,340 L 552,372 L 530,372 Z",
];
const LUBANG: V2 = [314, 251];
const PhilMap: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-300 + i * 90} x2={1200} y2={-300 + i * 90} stroke={C.gold} strokeWidth={0.8} opacity={0.12} />)}
    {Array.from({ length: 16 }, (_, i) => <line key={`v${i}`} x1={-400 + i * 90} y1={-300} x2={-400 + i * 90} y2={1000} stroke={C.gold} strokeWidth={0.8} opacity={0.12} />)}
    <text x={196} y={372} fontFamily={FONT_H} fontSize={48} letterSpacing={13} fill={C.goldLit} opacity={0.5 * pr(f, 26, 40) * (1 - pr(f, 44, 74))}>FILIPINA</text>
    {LAND.map((d, i) => <path key={`s${i}`} d={d} transform="translate(5 6)" fill="#000" opacity={0.45} />)}
    {LAND.map((d, i) => <path key={i} d={d} fill="#4a5a1c" stroke={C.gold} strokeWidth={1.8} strokeLinejoin="round" opacity={0.95} />)}
    {LAND.map((d, i) => <path key={`l${i}`} d={d} fill="none" stroke="#9aa83a" strokeWidth={1} opacity={0.35} transform="translate(-2 -2)" />)}
    {Array.from({ length: 22 }, (_, i) => {
      const x = 150 + R(31, i) * 520; const y = 80 + R(32, i) * 520;
      return <circle key={`i${i}`} cx={x} cy={y} r={1.6 + R(33, i) * 2.4} fill="#4a5a1c" opacity={0.5} />;
    })}
    {/* Pulau Lubang: hutan hijau + dua puncak (ditiru dari peta rinci) */}
    <path d="M 307,241 L 318,238 L 323,252 L 317,263 L 308,256 Z" fill="#6f8a22" stroke={C.goldLit} strokeWidth={1.2} />
    <polygon points="311,250 314,244 317,250" fill="#2a3a10" /><polygon points="314,258 317,252 320,258" fill="#2a3a10" />
    <circle cx={LUBANG[0]} cy={LUBANG[1]} r={4 + 3 * Math.sin(f / 6)} fill="none" stroke={C.blood} strokeWidth={1.6} opacity={0.9} />
  </g>
);

const Hut: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const flick = 0.75 + 0.25 * Math.sin(f / 3) * Math.sin(f / 7);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-120, -60, 60, 120].map((px) => <rect key={px} x={px - 8} y={130} width={16} height={110} fill="#05090c" />)}
      <rect x={-150} y={110} width={300} height={26} fill="#070d12" />
      <rect x={-130} y={-10} width={260} height={122} fill="#0a1218" />
      <rect x={-40} y={20} width={80} height={70} fill="#ffb84a" opacity={flick} />
      <circle cx={0} cy={55} r={190} fill="#ff9a2e" opacity={0.2 * flick} style={{ filter: "blur(36px)" }} />
      <line x1={0} y1={20} x2={0} y2={90} stroke="#0a1218" strokeWidth={5} /><line x1={-40} y1={55} x2={40} y2={55} stroke="#0a1218" strokeWidth={5} />
      <polygon points="-190,-6 0,-170 190,-6" fill="#05080b" />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-170 + i * 14} y1={-8 - i * 4} x2={-8 + i * 24} y2={-165 + i * 2} stroke="#0e1822" strokeWidth={4} />)}
      <polygon points="-190,-6 0,-170 -30,-166 -196,-6" fill="#16283a" opacity={0.8} />
      <polyline points="150,240 150,150 190,150 190,240" fill="none" stroke="#05090c" strokeWidth={6} />
    </g>
  );
};

const Fire: React.FC<{ x: number; y: number; s?: number; f: number; k?: number }> = ({ x, y, s = 1, f, k = 1 }) => {
  const fl = (i: number, amp: number) => Math.sin(f / (3 + i) + i * 2) * amp;
  const flame = (w: number, h: number, i: number, col: string) => {
    const hh = h * k * (0.9 + 0.1 * Math.sin(f / (2 + i) + i));
    return <polygon points={pts([[-w, 0], [-w * 0.7 + fl(i, 8), -hh * 0.45], [fl(i + 1, 12), -hh], [w * 0.6 + fl(i + 2, 8), -hh * 0.5], [w, 0]])} fill={col} />;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-60} r={420 * (0.4 + 0.6 * k)} fill="#ff9a2e" opacity={0.26 + 0.06 * Math.sin(f / 4)} style={{ mixBlendMode: "screen", filter: "blur(46px)" }} />
      <polygon points="-90,10 90,-10 100,10 -80,26" fill="#2a1508" /><polygon points="-80,-8 90,22 80,34 -90,12" fill="#3a1d0a" />
      {flame(70, 190, 0, "#b3261a")}{flame(52, 150, 1, "#ff9a2e")}{flame(30, 105, 2, "#ffe07a")}
    </g>
  );
};

/** pesawat sekutu (siluet) */
const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill="#050a06">
    <polygon points="-120,0 -60,-12 40,-12 120,-4 130,4 40,14 -60,12" />
    <polygon points="-10,-10 20,-10 -30,-70 -48,-70" /><polygon points="-10,12 20,12 -30,72 -48,72" />
    <polygon points="-120,0 -96,-8 -110,-34 -126,-34" /><circle cx={-4} cy={0} r={5} fill="#c9a227" opacity={0.6} />
  </g>
);

const Dove: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const w = Math.sin(f / 3) * 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <polygon points="-40,0 -8,-10 30,-4 48,-12 34,4 20,12 -16,12" fill="#fff6dc" />
      <polygon points={`-6,-6 24,-6 -14,${-52 - w} -30,${-48 - w}`} fill="#f0e6c4" />
      <polygon points={`-6,8 22,6 -10,${34 + w * 0.5} -26,${30 + w * 0.5}`} fill="#d8cca6" />
      <circle cx={42} cy={-8} r={2.4} fill="#222" />
    </g>
  );
};

/** daun jatuh (waktu berlalu) */
const Leaves: React.FC<{ f: number; n?: number; seed?: number; speed?: number }> = ({ f, n = 30, seed = 11, speed = 1 }) => (
  <Svg>
    {Array.from({ length: n }, (_, i) => {
      const x = R(seed, i) * (W + 200) - 100 + Math.sin(f / 18 + i) * 60 - f * 1.2 * speed;
      const y = (((R(seed, i + 30) * (H + 300) + f * (5 + R(seed, i + 60) * 7) * speed) % (H + 300)) + (H + 300)) % (H + 300) - 150;
      const r = f * (3 + R(seed, i + 90) * 5) * speed + i * 40;
      const sz = 16 + R(seed, i + 120) * 26;
      const col = ["#7d7a1c", "#a8861a", "#5b6218", "#8a4a12"][i % 4];
      return (
        <g key={i} transform={`translate(${((x % (W + 200)) + (W + 200)) % (W + 200) - 100} ${y}) rotate(${r}) scale(${1})`}>
          <polygon points={`0,${-sz} ${sz * 0.45},0 0,${sz} ${-sz * 0.45},0`} fill={col} opacity={0.85} />
          <line x1={0} y1={-sz} x2={0} y2={sz} stroke="#1a1204" strokeWidth={2} opacity={0.5} />
        </g>
      );
    })}
  </Svg>
);

/** pisang (tandan) */
const Banana: React.FC<{ x: number; y: number; ex: number; ey: number; cx: number; cy: number }> = ({ x, y, ex, ey, cx, cy }) => (
  <g>
    <path d={`M ${x},${y} Q ${cx},${cy} ${ex},${ey}`} stroke="#6b5a10" strokeWidth={78} strokeLinecap="round" fill="none" />
    <path d={`M ${x - 4},${y} Q ${cx - 7},${cy} ${ex - 6},${ey}`} stroke={C.gold} strokeWidth={58} strokeLinecap="round" fill="none" />
    <path d={`M ${x - 10},${y + 4} Q ${cx - 18},${cy} ${ex - 12},${ey - 4}`} stroke={C.goldLit} strokeWidth={11} strokeLinecap="round" fill="none" opacity={0.7} />
    <circle cx={ex} cy={ey + 2} r={13} fill="#2a1d04" />
  </g>
);

/** sinar matahari menyebar (finale) */
const Rays: React.FC<{ x: number; y: number; f: number; n?: number; color?: string; len?: number }> = ({ x, y, f, n = 14, color = "#ffd24a", len = 1500 }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 0.12})`} style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const w = 0.09;
      return <polygon key={i} points={pts([[0, 0], [Math.cos(a - w) * len, Math.sin(a - w) * len], [Math.cos(a + w) * len, Math.sin(a + w) * len]])} fill={color} opacity={0.12 + 0.05 * Math.sin(f / 20 + i)} />;
    })}
  </g>
);

/* ═════════════════════ SCENE 1–9 ═════════════════════ */

/** 1 · 0,0–3,5 dtk — "Bayangkan, kamu bersembunyi di tengah hutan belantara" */
const S1: React.FC<{ f: number }> = ({ f }) => {
  const fx = 360; const fy = 690; const fs = 0.84;
  const ex = (d: number) => fx + (96 + d) * fs;
  const ey = fy + 281 * fs;
  const bl = 1 - blinkAt(f, 64, 20);
  const glint = 0.7 + 0.3 * Math.sin(f / 7);
  return (
    <>
      <Jungle f={f} mood="day" seed={1} glow={{ x: 760, y: 300, r: 700, a: 0.6 }} shafts={5}
        mid={
          <Svg>
            <Figure id="s1" x={fx} y={fy} s={fs} pose={poseCrouch(f)} dark={0.26} worn={0.6} expr="alert" />
            {[-22, 22].map((d) => <ellipse key={d} cx={ex(d)} cy={ey} rx={7} ry={3.6 * bl} fill="#e6e1b5" opacity={glint} />)}
            {[-22, 22].map((d) => <ellipse key={`b${d}`} cx={ex(d)} cy={ey} rx={15} ry={9} fill="#e6e1b5" opacity={0.12 * glint} style={{ filter: "blur(4px)" }} />)}
          </Svg>
        } />
      <Dust f={f} n={40} />
    </>
  );
};

/** 2 · 3,5–7,7 dtk — "Pulau Lubang, Filipina, selama hampir 3 dekade" */
const S2: React.FC<{ f: number }> = ({ f }) => {
  const e = pr(f, 40, 122, eio);
  const k = lerp(1.3, 4.6, e);
  const anc: V2 = [lerp(365, LUBANG[0], e), lerp(325, LUBANG[1], e)];
  const scr: V2 = [540, lerp(640, 600, e)];
  const sx = scr[0] + (LUBANG[0] - anc[0]) * k;
  const sy = scr[1] + (LUBANG[1] - anc[1]) * k;
  const lab1 = pr(f, 4, 16);
  return (
    <>
      <Svg>
        <defs>
          <radialGradient id="sea2" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#12361f" /><stop offset="1" stopColor="#040b06" /></radialGradient>
        </defs>
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#sea2)" />
        <g transform={`translate(${scr[0]} ${scr[1]}) scale(${k}) translate(${-anc[0]} ${-anc[1]})`}>
          <PhilMap f={f} />
        </g>
        {/* panah penunjuk Pulau Lubang */}
        <g opacity={lab1}>
          <line x1={sx} y1={sy - 30 * Math.min(2, k / 2)} x2={sx} y2={sy - 150} stroke={C.goldLit} strokeWidth={4} />
          <circle cx={sx} cy={sy} r={22 + 6 * Math.sin(f / 5)} fill="none" stroke={C.blood} strokeWidth={5} />
        </g>
      </Svg>
      <div style={{ position: "absolute", left: sx - 340, top: sy - 236, width: 680, textAlign: "center", opacity: lab1, fontFamily: FONT_H, fontWeight: 800, fontSize: 78, letterSpacing: 4, color: "#fff0a0", WebkitTextStroke: "6px #1a1204", paintOrder: "stroke fill" }}>PULAU LUBANG</div>
      <Big text="Hampir 3 dekade" f={f} a={50} y={1010} size={88} />
    </>
  );
};

/** 3 · 7,7–11,9 dtk — "Setiap gemerisik daun di telingamu adalah tanda bahaya" */
const S3: React.FC<{ f: number }> = ({ f }) => {
  const hb = Math.pow(0.5 + 0.5 * Math.sin(f * 0.36), 4);
  const look: V2 = [Math.sin(f / 9) * 0.9, Math.sin(f / 13) * 0.4];
  return (
    <>
      <Jungle f={f} mood="day" seed={3} glow={{ x: 200, y: 500, r: 760, a: 0.5 }} fronds={false} shafts={3} />
      <Layer d={0.9}>
        <Svg>
          {[0, 1, 2].map((i) => {
            const ph = (f * 0.04 + i / 3) % 1;
            return <circle key={i} cx={120} cy={640} r={ph * 520} fill="none" stroke={C.goldLit} strokeWidth={6 * (1 - ph)} opacity={(1 - ph) * 0.55} />;
          })}
        </Svg>
      </Layer>
      <Layer d={1}>
        <Svg>
          <Figure id="s3" x={540 + Math.sin(f / 10) * 4} y={262 + Math.sin(f / 22) * 5} s={4.3} pose={{ ...poseStand(f), tilt: Math.sin(f / 15) * 2.5 }}
            expr="alert" turn={0.35} look={look} blink={blinkAt(f, 56, 8)} worn={0.7} age={0.35} />
        </Svg>
      </Layer>
      <Layer d={1.9} blur={4}>
        <Svg>
          <Frond x={-90} y={880} len={560} angle={-24} sway={12} f={f * 2.4} color="#030a05" lit="#0b1c0e" lw={170} n={11} seed={3} />
          <Frond x={W + 90} y={1000} len={520} angle={204} sway={10} f={f * 2.1} color="#030a05" lit="#0b1c0e" lw={170} n={11} seed={5} />
        </Svg>
      </Layer>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 24% 38%, rgba(170,22,10,${0.10 + 0.22 * hb}), rgba(0,0,0,0) 62%)`, mixBlendMode: "screen" }} />
      <Dust f={f} n={24} seed={8} />
    </>
  );
};

/** 4 · 11,9–17,4 dtk — "setiap langkahmu harus tanpa suara agar tidak terdeteksi musuh" */
const S4: React.FC<{ f: number }> = ({ f }) => {
  const gy = 1150;
  return (
    <>
      <Jungle f={f} mood="day" seed={4} scroll={3.2} ground={false} fronds={false} glow={{ x: 860, y: 340, r: 700, a: 0.55 }} shafts={4} />
      <Layer d={1}>
        <Svg>
          <Ground y={gy} f={f} scroll={9} />
          <ellipse cx={500} cy={gy + 10} rx={230} ry={20} fill="#000" opacity={0.45} />
          <Figure id="s4" x={410} y={gy - 992 * 0.92} s={0.92} pose={poseSneak(f)} expr="tense" look={[0.8, 0.05 * Math.sin(f / 8)]} worn={0.55} blink={blinkAt(f, 70, 10)} />
        </Svg>
      </Layer>
      <Layer d={2.1} blur={5}>
        <Svg>
          {[0, 1, 2].map((i) => (
            <Frond key={i} x={(((1500 - f * 8.5 + i * 760) % 2280) + 2280) % 2280 - 400} y={1560} len={460} angle={-98 + i * 8} droop={0.1} color="#030a05" lit="#0b1c0e" lw={150} n={10} f={f} seed={i + 4} sway={4} />
          ))}
        </Svg>
      </Layer>
      <Dust f={f} n={30} seed={14} />
    </>
  );
};

/** 5 · 17,4–20,7 dtk — "Tahun 1945 sudah lama berlalu." */
const S5: React.FC<{ f: number }> = ({ f }) => {
  const a = (f / 99) * Math.PI * 4;
  const day = 0.5 + 0.5 * Math.cos(a);
  const top = interpolateColors(day, [0, 1], ["#02060f", "#1d3d1a"]);
  const mid = interpolateColors(day, [0, 1], ["#0a1938", "#8a8a24"]);
  const hor = interpolateColors(day, [0, 1], ["#16305f", "#e3a21a"]);
  const sun: V2 = [540 + 520 * Math.sin(a), 1010 - 560 * Math.cos(a)];
  const moon: V2 = [540 - 520 * Math.sin(a), 1010 + 560 * Math.cos(a)];
  const tree = Array.from({ length: 22 }, (_, i): V2 => [i * 52 - 20, 1010 - 30 - R(5, i) * 70]);
  return (
    <>
      <Svg>
        <defs>
          <linearGradient id="sk5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.55" stopColor={mid} /><stop offset="1" stopColor={hor} /></linearGradient>
        </defs>
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#sk5)" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={R(6, i) * W} cy={R(7, i) * 900} r={1 + R(8, i) * 2} fill="#fff6d8" opacity={clamp(1 - day * 2.2) * (0.5 + 0.5 * Math.sin(f / 5 + i))} />)}
        <circle cx={sun[0]} cy={sun[1]} r={260} fill={C.gold} opacity={0.18} />
        <circle cx={sun[0]} cy={sun[1]} r={96} fill="#ffe27a" />
        <circle cx={moon[0]} cy={moon[1]} r={70} fill="#dfe8ff" /><circle cx={moon[0] + 22} cy={moon[1] - 8} r={62} fill={top} opacity={0.0} />
        <polygon points={pts([[-60, 1100], ...tree, [W + 60, 1100]])} fill="#030904" />
        <polygon points={pts([[-60, 1100], ...tree.map((p, i): V2 => [p[0] + 26, p[1] + 38 + (i % 3) * 10]), [W + 60, 1100]])} fill="#020603" />
        <Ground y={1070} f={f} color="#020603" lit="rgba(227,185,9,.12)" />
        <Figure id="s5" x={230} y={1066 - 992 * 0.34} s={0.34} pose={poseCrouch(f)} dark={0.14} />
      </Svg>
      <Leaves f={f} n={22} seed={15} speed={1.5} />
      <Big text="1945" f={f} a={4} y={230} size={300} color="#d9cf9d" track={14} out={undefined} />
    </>
  );
};

/** 6 · 20,7–26,5 dtk — dunia di luar sudah damai */
const S6: React.FC<{ f: number }> = ({ f }) => {
  const rise = pr(f, 0, 170, eio);
  const sunY = lerp(950, 760, rise);
  const arch = "M 150,1180 L 150,640 A 390,390 0 0 1 930,640 L 930,1180 Z";
  const dove = pr(f, 72, 168, Easing.linear);
  return (
    <>
      <Layer d={0.5}>
        <Svg>
          <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="#030803" />
          <Trunks seed={61} n={9} color="#07120a" lit="rgba(227,185,9,.10)" wMin={60} wMax={160} />
        </Svg>
      </Layer>
      <Layer d={0.9}>
        <Svg>
          <defs>
            <clipPath id="arch6"><path d={arch} /></clipPath>
            <linearGradient id="sky6" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2c1a40" /><stop offset="0.4" stopColor="#c2492a" /><stop offset="0.75" stopColor="#ffb23a" /><stop offset="1" stopColor="#ffe9a0" />
            </linearGradient>
            <linearGradient id="sea6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e89a30" /><stop offset="1" stopColor="#5a2a14" /></linearGradient>
          </defs>
          <g clipPath="url(#arch6)">
            <rect x={100} y={240} width={900} height={760} fill="url(#sky6)" />
            <circle cx={540} cy={sunY} r={330} fill="#fff0b0" opacity={0.22} />
            <circle cx={540} cy={sunY} r={112} fill="#fff4c0" />
            {[0, 1, 2].map((i) => <ellipse key={i} cx={260 + i * 270 + Math.sin(f / 60 + i) * 20} cy={470 + i * 50} rx={170} ry={22} fill="#ff9a5a" opacity={0.45} />)}
            {Array.from({ length: 12 }, (_, i) => {
              const bx = 560 + i * 32; const bw = 28 + R(21, i) * 12; const bh = 50 + R(22, i) * 170;
              return (
                <g key={i}>
                  <rect x={bx} y={900 - bh} width={bw} height={bh} fill="#1d1010" />
                  {Array.from({ length: Math.floor(bh / 26) }, (_, j) => R(23, i * 9 + j) > 0.45 && <rect key={j} x={bx + 6} y={900 - bh + 8 + j * 24} width={6} height={9} fill="#ffd36a" opacity={0.6 + 0.3 * Math.sin(f / 9 + i + j)} />)}
                </g>
              );
            })}
            <rect x={100} y={900} width={900} height={300} fill="url(#sea6)" />
            <polygon points={pts([[500, 905], [580, 905], [600, 1180], [480, 1180]])} fill="#ffe27a" opacity={0.5} />
            {Array.from({ length: 10 }, (_, i) => <line key={i} x1={150 + R(24, i) * 700} y1={930 + i * 24} x2={230 + R(24, i) * 700} y2={930 + i * 24} stroke="#ffe9a0" strokeWidth={4} opacity={0.4} />)}
            <Dove x={lerp(120, 980, dove)} y={lerp(560, 420, dove) + Math.sin(f / 9) * 14} s={1.5} f={f} />
          </g>
          <path d={arch} fill="none" stroke={C.gold} strokeWidth={7} opacity={0.55} />
        </Svg>
      </Layer>
      <Layer d={1.4} blur={2}>
        <Svg>
          <Frond x={130} y={330} len={430} angle={30} droop={0.5} color="#030803" lit="#0b1a0c" lw={140} n={11} f={f} seed={61} />
          <Frond x={950} y={330} len={430} angle={150} droop={0.5} color="#030803" lit="#0b1a0c" lw={140} n={11} f={f} seed={62} />
          <Figure id="s6" x={180} y={335} s={0.9} pose={poseStand(f)} dark={0} />
        </Svg>
      </Layer>
      <Dust f={f} n={30} seed={26} color="#ffd36a" />
    </>
  );
};

/** kartu selebaran jatuh */
const FallLeaflets: React.FC<{ f: number; n: number; size: number; blur?: number; op?: number; seed?: number }> = ({ f, n, size, blur = 0, op = 1, seed = 70 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, perspective: 900, filter: blur ? `blur(${blur}px)` : undefined, opacity: op, pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const sz = size * (0.7 + R(seed, i) * 0.7);
      const sp = 3.2 + R(seed, i + 10) * 3.4;
      const y = (((R(seed, i + 20) * (H + 400) + f * sp) % (H + 400)) + (H + 400)) % (H + 400) - 200;
      const x = R(seed, i + 30) * W + Math.sin(f / (16 + i % 5) + i) * 70;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz * 1.42, background: "#e6d3a8", borderLeft: `${sz * 0.14}px solid ${i % 2 ? "#2d6a96" : "#d8402f"}`, boxShadow: "0 6px 14px rgba(0,0,0,.4)", transform: `rotate(${Math.sin(f / 11 + i) * 40}deg) rotateX(${f * 6 + i * 50}deg)` }}>
          <div style={{ margin: `${sz * 0.3}px ${sz * 0.1}px`, height: sz * 0.12, background: i % 2 ? "#d8402f" : "#2d6a96", opacity: 0.8 }} />
        </div>
      );
    })}
  </div>
);

/** 7 · 26,5–32,6 dtk — selebaran: tipu muslihat musuh */
const S7: React.FC<{ f: number }> = ({ f }) => {
  const p2 = pr(f, 34, 44) * (1 - pr(f, 100, 110));
  const p3 = pr(f, 100, 112);
  const k = pr(f, 38, 58, eback);
  const stamp = (f - 147) / 1;
  const sk = pr(f, 147, 155, eback);
  return (
    <>
      <Jungle f={f} mood="day" seed={7} glow={{ x: 740, y: 200, r: 800, a: 0.7 }} shafts={3} fronds={p3 > 0.5} />
      <Svg><Plane x={lerp(-200, 1300, pr(f, 0, 70, Easing.linear))} y={250} s={1.4} rot={-3} /></Svg>
      <FallLeaflets f={f} n={22} size={58} op={1 - p3 * 0.3} />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: p2 }}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(255,214,90,.35), rgba(0,0,0,0) 60%)" }} />
        {([["cease", 300, -7], ["surrender", 780, 6]] as const).map(([kind, cx, r], i) => (
          <div key={kind} style={{ position: "absolute", left: cx - 220, top: 410 + (1 - k) * 260 + Math.sin(f / 18 + i * 2) * 8, transform: `rotate(${r + (1 - k) * (i ? 20 : -20)}deg) scale(${0.8 + 0.2 * k})`, filter: "drop-shadow(0 18px 24px rgba(0,0,0,.6))" }}>
            <Leaflet kind={kind} w={440} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: p3, transform: `translateY(${(1 - p3) * 60}px)` }}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 40%, rgba(170,22,10,.28), rgba(0,0,0,0) 60%)" }} />
        <Svg>
          <Figure id="s7" x={540 + Math.sin(f / 30) * 6} y={530} s={3.5} pose={{ ...poseStand(f), tilt: -3 }} expr="suspicious" turn={0.3} look={[0.7, 0.1]} blink={blinkAt(f, 60, 4)} worn={0.7} age={0.35} />
        </Svg>
        <FallLeaflets f={f + 40} n={6} size={150} blur={3} seed={90} />
      </div>
      {sk > 0 && stamp >= 0 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, background: "#fff", opacity: 0.4 * (1 - pr(f, 147, 156)) }} />
          <Stamp text="Tipu muslihat" f={f} a={147} y={300} size={100} />
        </>
      )}
    </>
  );
};

/** 8 · 32,6–35,6 dtk — merawat senapan */
const S8: React.FC<{ f: number }> = ({ f }) => {
  const x = 70; const y = 900; const s = 1.25; const th = rad(-14);
  const rw = (lx: number, ly: number): V2 => [x + s * (lx * Math.cos(th) - ly * Math.sin(th)), y + s * (lx * Math.sin(th) + ly * Math.cos(th))];
  const u = 400 + 170 * Math.sin(f / 9);
  const hp = rw(u, -118);
  const gl = ((f % 50) / 50) * 1.35;
  const sp = rw(lerp(200, 700, Math.min(1, gl)), -38);
  return (
    <>
      <Jungle f={f} mood="day" seed={8} glow={{ x: 60, y: 820, r: 760, a: 0.7 }} ground={false} shafts={2} density={0.7} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.42)" }} />
      <Layer d={1}>
        <Svg>
          <Rifle id="s8" x={x} y={y} rot={-14} s={s} gleam={gl <= 1 ? gl : -1} />
          <g transform={`translate(${x} ${y}) rotate(-14) scale(${s})`}>
            <polygon points={`${u - 74},-70 ${u + 70},-64 ${u + 82},14 ${u - 66},10`} fill={C.cream} stroke="#b6a878" strokeWidth={3} />
            <line x1={u - 56} y1={-44} x2={u + 60} y2={-40} stroke="#b6a878" strokeWidth={3} /><line x1={u - 58} y1={-20} x2={u + 62} y2={-18} stroke="#b6a878" strokeWidth={3} />
          </g>
          {gl <= 1 && gl > 0.05 && (
            <polygon points={pts([[sp[0], sp[1] - 40], [sp[0] + 8, sp[1] - 8], [sp[0] + 40, sp[1]], [sp[0] + 8, sp[1] + 8], [sp[0], sp[1] + 40], [sp[0] - 8, sp[1] + 8], [sp[0] - 40, sp[1]], [sp[0] - 8, sp[1] - 8]])} fill="#fff6c8" opacity={0.9 * Math.sin(gl * Math.PI)} />
          )}
          <ArmHand id="s8a" a={[hp[0] + 520, hp[1] - 830]} b={hp} w1={150} w2={104} s={2.1} grip={0.9} />
        </Svg>
      </Layer>
      <Dust f={f} n={26} seed={18} />
    </>
  );
};

/** 9 · 35,6–37,85 dtk — memperbaiki seragam yang lapuk */
const S9: React.FC<{ f: number }> = ({ f }) => {
  const c: V2 = [540, 800];
  const rot = -8;
  const n = Math.floor(pr(f, 12, 62, Easing.linear) * 16);
  const stitchAt = (i: number): V2 => {
    const ph = (i / 16) * Math.PI * 2;
    const px = Math.cos(ph) * 196; const py = Math.sin(ph) * 152;
    const r = rad(rot);
    return [c[0] + px * Math.cos(r) - py * Math.sin(r), c[1] + px * Math.sin(r) + py * Math.cos(r)];
  };
  const cur = stitchAt(n);
  const nang = 26 + Math.sin(f / 3.5) * 14;
  const dir: V2 = [Math.sin(rad(nang)), -Math.cos(rad(nang))];
  const wrist: V2 = [cur[0] + dir[0] * 320, cur[1] + dir[1] * 320];
  const pk = pr(f, 2, 14, eback);
  return (
    <>
      <Jungle f={f} mood="day" seed={9} glow={{ x: 100, y: 900, r: 700, a: 0.7 }} ground={false} fronds={false} shafts={2} density={0.6} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.5)" }} />
      <Layer d={1}>
        <Svg>
          <defs><HG id="fab9" x1={0} y1={330} x2={0} y2={1200} a="#60661c" b={C.oliveDk} at={0.62} /></defs>
          <polygon points="-40,340 1120,300 1130,1190 -50,1220" fill="url(#fab9)" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M -40,${360 + i * 72} Q 540,${350 + i * 72 + Math.sin(i) * 14} 1120,${330 + i * 72}`} stroke="#000" strokeWidth={2} opacity={0.12} fill="none" />)}
          <polygon points="-40,340 1120,300 1130,360 -40,400" fill={C.amber} opacity={0.14} />
          <polygon points={pts([[-150, -90], [-60, -150], [10, -80], [92, -150], [170, -70], [214, -4], [170, 80], [96, 56], [18, 150], [-70, 90], [-160, 124], [-200, 20]].map((p): V2 => [c[0] + p[0], c[1] + p[1]]))} fill="#0f0a03" />
          <g transform={`translate(${c[0]} ${c[1]}) rotate(${rot + 4}) scale(${pk})`}>
            <polygon points="-210,-165 200,-175 225,170 -200,185" fill="#7a6422" stroke="#2a2208" strokeWidth={4} />
            <polygon points="-210,-165 200,-175 225,170 -200,185" fill="none" stroke={C.goldLit} strokeWidth={3} opacity={0.3} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-190} y1={-120 + i * 80} x2={200} y2={-130 + i * 80} stroke="#2a2208" strokeWidth={2} opacity={0.25} />)}
          </g>
          {Array.from({ length: n }, (_, i) => {
            const p = stitchAt(i); const ph = (i / 16) * Math.PI * 2 + rad(rot);
            return <line key={i} x1={p[0] - Math.cos(ph) * 16} y1={p[1] - Math.sin(ph) * 16} x2={p[0] + Math.cos(ph) * 16} y2={p[1] + Math.sin(ph) * 16} stroke={C.cream} strokeWidth={8} strokeLinecap="round" />;
          })}
          <g transform={`translate(${cur[0]} ${cur[1]}) rotate(${nang})`}>
            <line x1={0} y1={0} x2={0} y2={-310} stroke="#e6edf0" strokeWidth={7} strokeLinecap="round" />
            <ellipse cx={0} cy={-290} rx={3.5} ry={10} fill="#222" />
            <path d="M 0,-290 Q 90,-190 40,-90 T 96,40" stroke={C.cream} strokeWidth={4} fill="none" />
          </g>
          <ArmHand id="s9r" a={[wrist[0] + dir[0] * 560, wrist[1] + dir[1] * 560]} b={wrist} w1={150} w2={104} s={2.1} grip={0.85} />
          <ArmHand id="s9l" a={[-330, 1420]} b={[210, 980]} w1={150} w2={104} s={2.3} grip={0.3} />
        </Svg>
      </Layer>
      <Dust f={f} n={22} seed={19} />
    </>
  );
};

/* ═════════════════════ SCENE 10–18 ═════════════════════ */

/** 10 · 37,85–40,45 dtk — buah-buahan hutan */
const S10: React.FC<{ f: number }> = ({ f }) => {
  const sway = Math.sin(f / 22) * 1.6;
  const T: V2 = [500, 900];
  const hp: V2 = f < 46 ? mix2([1100, 1300], T, pr(f, 6, 40, eio)) : mix2(T, [600, 1060], pr(f, 46, 64, eio));
  const grip = pr(f, 38, 46);
  const picked = f >= 44;
  const dx = picked ? hp[0] - T[0] : 0;
  const dy = picked ? hp[1] - T[1] : 0;
  const nanas = Array.from({ length: 10 }, (_, i) => {
    const row = Math.floor(i / 2); const sg = i % 2 ? 1 : -1;
    const y0 = 470 + row * 26; const ex = 620 + sg * (44 + row * 30); const ey = y0 + 300 + row * 6;
    return { x: 620 + sg * 8, y: y0, cx: 620 + sg * (124 + row * 16), cy: y0 + 150, ex, ey };
  });
  return (
    <>
      <Jungle f={f} mood="day" seed={10} glow={{ x: 560, y: 500, r: 820, a: 0.75 }} ground={false} fronds={false} shafts={3} />
      <Layer d={0.9}>
        <Svg>
          <Frond x={-40} y={120} len={760} angle={20} droop={0.3} color="#20431a" lit="#4f7e22" lw={210} n={13} f={f} seed={101} />
          <Frond x={W + 40} y={200} len={720} angle={160} droop={0.3} color="#20431a" lit="#4f7e22" lw={210} n={13} f={f} seed={102} />
          <g transform={`rotate(${sway} 620 -20)`}>
            <line x1={620} y1={-30} x2={620} y2={470} stroke="#3a4a12" strokeWidth={26} />
            {nanas.map((b, i) => (i === 8 && picked ? null : <Banana key={i} {...b} />))}
            <polygon points="592,430 648,430 656,530 584,530" fill="#4a3a10" stroke="#241c06" strokeWidth={3} />
          </g>
          {picked && <g transform={`translate(${dx} ${dy})`}><g transform={`rotate(${-pr(f, 46, 64) * 22} ${nanas[8].ex} ${nanas[8].ey})`}><Banana {...nanas[8]} /></g></g>}
          <ArmHand id="s10a" a={[hp[0] + 520, hp[1] + 520]} b={hp} w1={160} w2={108} s={2.4} grip={grip} />
        </Svg>
      </Layer>
      <Dust f={f} n={26} seed={20} />
    </>
  );
};

/** 11 · 40,45–43,1 dtk — jarahan di desa (malam) */
const S11: React.FC<{ f: number }> = ({ f }) => {
  const px = lerp(60, 800, pr(f, 0, 80, Easing.linear));
  const has = px > 520;
  return (
    <>
      <Jungle f={f} mood="night" seed={11} glow={{ x: 840, y: 300, r: 560, a: 0.7 }} ground={false} shafts={0} fog />
      <Layer d={0.8}>
        <Svg>
          <circle cx={840} cy={300} r={86} fill="#dfe8ff" /><circle cx={870} cy={284} r={74} fill="#0b1a3a" opacity={0.0} />
          <Ground y={1100} f={f} color="#03070f" lit="rgba(120,170,255,.2)" />
          <Hut x={700} y={820} s={1.15} f={f} />
          {!has && <ellipse cx={560} cy={1078} rx={42} ry={50} fill="#3a2a14" />}
          <ellipse cx={px + 90} cy={1108} rx={150} ry={16} fill="#000" opacity={0.5} />
          <Figure id="s11" x={px} y={1100 - 992 * 0.55} s={0.55} pose={poseSneak(f * 1.1)} dark={0.3} />
          {has && <ellipse cx={px + 34} cy={668} rx={40} ry={50} fill="#4a3618" transform={`rotate(-20 ${px + 34} 668)`} />}
        </Svg>
      </Layer>
      <Dust f={f} n={26} seed={21} color="#9fc0ff" rise={0.3} />
    </>
  );
};

/** 12 · 43,1–51,7 dtk — rekan-rekan satu per satu hilang */
const S12: React.FC<{ f: number }> = ({ f }) => {
  const k = lerp(1, 0.3, pr(f, 40, 220, Easing.linear));
  const gy = 1110;
  const fs = 0.55;
  const comrades = [
    { x: 140, tv: 87, pose: poseStand(f), id: "c1" },
    { x: 310, tv: 116, pose: poseSalute(f, 1), id: "c2" },
    { x: 700, tv: 147, pose: poseStand(f), id: "c3" },
  ];
  const ox = lerp(900, 650, pr(f, 170, 235, eio));
  return (
    <>
      <Jungle f={f} mood="night" seed={12} glow={null} ground={false} shafts={2} />
      <Layer d={0.9}>
        <Svg>
          <Ground y={gy} f={f} color="#030710" lit="rgba(255,154,46,.25)" />
          <Fire x={540} y={gy - 6} s={1.15} f={f} k={k} />
          {comrades.map((c) => {
            const fade = 1 - pr(f, c.tv, c.tv + 22, Easing.linear);
            const rise = pr(f, c.tv, c.tv + 30, Easing.linear) * 40;
            return (
              fade > 0.01 && (
                <g key={c.id} opacity={fade} transform={`translate(0 ${-rise})`}>
                  <Figure id={c.id} x={c.x} y={gy - 992 * fs} s={fs} pose={c.pose} dark={0.38} expr="tired" worn={0.5} />
                </g>
              )
            );
          })}
          {comrades.map((c) => {
            const t = f - c.tv;
            return t > 0 && t < 60 && Array.from({ length: 9 }, (_, i) => (
              <circle key={`${c.id}${i}`} cx={c.x + (R(40, i) - 0.5) * 120 + Math.sin(t / 8 + i) * 14} cy={gy - 480 * fs - t * (1.4 + R(41, i) * 2.2) - R(42, i) * 80} r={3 + R(43, i) * 4} fill={C.goldLit} opacity={(1 - t / 60) * 0.9} />
            ));
          })}
          <Figure id="s12o" x={ox} y={gy - 992 * fs} s={fs} pose={poseStand(f)} expr="sad" worn={0.8} turn={-0.4} dark={0.85} />
        </Svg>
      </Layer>
      <div style={{ opacity: 1 - pr(f, 50, 70) }}><Leaves f={f} n={26} seed={16} speed={1.8} /></div>
      <Dust f={f} n={30} seed={22} color="#ffb04a" rise={1.2} />
    </>
  );
};

/** 13 · 51,7–54,7 dtk — menolak percaya */
const S13: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Jungle f={f} mood="red" seed={13} glow={{ x: 120, y: 560, r: 760, a: 0.8 }} fronds={false} shafts={2} />
    <Layer d={1}>
      <Svg>
        <Figure id="s13" x={540 + Math.sin(f / 5) * 12} y={300} s={4.6} pose={{ ...poseStand(f), tilt: Math.sin(f / 5) * 4 }} expr="angry" turn={-0.3} look={[-0.6, 0.05]} blink={blinkAt(f, 80, 30)} worn={0.8} age={0.4} />
      </Svg>
    </Layer>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 20% 35%, rgba(150,20,10,.34), rgba(0,0,0,0) 62%)", mixBlendMode: "screen" }} />
    <Dust f={f} n={22} seed={23} color="#ff9a5a" />
  </>
);

/** 14 · 54,7–58,7 dtk — komandanmu datang */
const S14: React.FC<{ f: number }> = ({ f }) => {
  const p = pr(f, 0, 112, Easing.inOut(Easing.quad));
  const s = lerp(0.36, 0.68, p);
  const gy = lerp(930, 1150, p);
  return (
    <>
      <Jungle f={f} mood="day" seed={14} glow={{ x: 540, y: 640, r: 640, a: 0.8 }} ground={false} fronds={false} shafts={4} />
      <Layer d={0.9}>
        <Svg>
          <circle cx={540} cy={gy - 420 * s} r={360} fill="#ffd36a" opacity={0.22} style={{ mixBlendMode: "screen" }} />
          <Ground y={gy} f={f} color="#0a1a0c" lit="rgba(227,185,9,.22)" />
          <g opacity={pr(f, 0, 34)}>
            <Figure id="s14" x={540} y={gy - 992 * s} s={s} pose={poseWalk(f * 1.4)} outfit="coat" expr="kind" age={0.8} dark={lerp(0.55, 1, p)} />
          </g>
        </Svg>
      </Layer>
      <Layer d={1}><Fog f={f} color="rgba(220,230,190,.30)" y={1000} /></Layer>
      <Layer d={1.4} blur={5}>
        <Svg><Figure id="s14b" x={150} y={250} s={2.4} pose={poseStand(f)} dark={0.1} /></Svg>
      </Layer>
      <Dust f={f} n={30} seed={24} />
    </>
  );
};

/** 15 · 58,7–66,7 dtk — Maret 1974: perintah dibacakan */
const S15: React.FC<{ f: number }> = ({ f }) => {
  const g = useContext(GFrame);
  const gy = 1150; const fs = 0.78;
  const t = g / FPS;
  const reading = t >= 61.37 && t <= 66.3;
  const paper: React.ReactNode = (
    <g>
      {t > 63.6 && <circle cx={0} cy={300} r={96} fill={C.goldLit} opacity={0.28 + 0.1 * Math.sin(f / 5)} />}
      <polygon points={pts([[-66, 250], [66, 246], [68, 352], [-64, 356]])} fill={C.paper} stroke="#a89466" strokeWidth={3} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-46} y1={272 + i * 18} x2={46 - (i % 2) * 18} y2={270 + i * 18} stroke="#5a4a2a" strokeWidth={3} />)}
      <circle cx={34} cy={332} r={9} fill={C.blood} />
    </g>
  );
  return (
    <>
      <Jungle f={f} mood="dawn" seed={15} glow={{ x: 540, y: 560, r: 880, a: 0.95 }} ground={false} fronds shafts={5} />
      <Layer d={0.95}>
        <Svg>
          <Rays x={540} y={560} f={f} n={12} len={1400} />
          <Ground y={gy} f={f} color="#0d1a0a" lit="rgba(255,200,60,.35)" />
          <ellipse cx={270} cy={gy + 8} rx={150} ry={16} fill="#000" opacity={0.4} /><ellipse cx={810} cy={gy + 8} rx={150} ry={16} fill="#000" opacity={0.4} />
          <Figure id="s15a" x={270} y={gy - 992 * fs} s={fs} pose={poseAttention(f)} expr={f > 160 ? "sad" : "resolute"} turn={0.5} worn={0.8} blink={blinkAt(f, 90, 20)} />
          <Figure id="s15b" x={810} y={gy - 992 * fs} s={fs} pose={poseRead(f)} outfit="coat" expr="kind" turn={-0.5} mouth={reading ? mouthAt(g) : 0} age={0.8} front={paper} />
        </Svg>
      </Layer>
      <Layer d={1}><Fog f={f} color="rgba(255,225,160,.22)" y={1120} /></Layer>
      <Big text="Maret 1974" f={f} a={8} y={196} size={128} out={138} />
      <Big text="Perintah gencatan senjata" f={f} a={149} y={210} size={74} color="#f4ecd0" />
      <Dust f={f} n={34} seed={25} />
    </>
  );
};

/** 16 · 66,7–69,6 dtk — meletakkan senjata */
const S16: React.FC<{ f: number }> = ({ f }) => {
  const e = pr(f, 10, 64, eio);
  const rot = lerp(-74, -3, e);
  const px = lerp(330, 120, e);
  const py = lerp(900, 1040, e);
  const s = 1.35;
  const th = rad(rot);
  const rw = (lx: number, ly: number): V2 => [px + s * (lx * Math.cos(th) - ly * Math.sin(th)), py + s * (lx * Math.sin(th) + ly * Math.cos(th))];
  const rel = pr(f, 60, 84);
  const h0 = rw(190, -30);
  const hx = h0[0] + rel * 140; const hy = h0[1] - rel * 190;
  const puff = pr(f, 62, 86);
  return (
    <>
      <Jungle f={f} mood="dawn" seed={16} glow={{ x: 540, y: 860, r: 900, a: 1 }} ground={false} fronds={false} shafts={4} />
      <Svg><Rays x={540} y={860} f={f} n={14} len={1500} /></Svg>
      <Layer d={1}>
        <Svg>
          <Ground y={1110} f={f} color="#0b1808" lit="rgba(255,210,80,.4)" />
          <Rifle id="s16" x={px} y={py} rot={rot} s={s} />
          {puff > 0 && puff < 1 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={rw(120 + i * 130, 40)[0]} cy={1100 - puff * 20} r={12 + puff * (50 + i * 6)} fill="#d8c27a" opacity={(1 - puff) * 0.45} style={{ filter: "blur(6px)" }} />)}
          <g opacity={1 - pr(f, 78, 90)}>
            <ArmHand id="s16a" a={[hx + 560, hy - 880]} b={[hx, hy]} w1={150} w2={104} s={2.1} grip={lerp(1, 0.15, rel)} />
          </g>
        </Svg>
      </Layer>
      <Layer d={1.6} blur={2}>
        <Svg>
          {Array.from({ length: 26 }, (_, i) => {
            const x = -40 + i * 46; const h = 90 + R(50, i) * 130;
            return <polygon key={i} points={pts([[x - 18, 1200], [x + Math.sin(f / 30 + i) * 8, 1200 - h], [x + 18, 1200]])} fill="#060d05" />;
          })}
        </Svg>
      </Layer>
      <Dust f={f} n={36} seed={26} color="#ffe07a" />
    </>
  );
};

/** 17 · 69,6–74,3 dtk — 29 tahun */
const S17: React.FC<{ f: number }> = ({ f }) => {
  const n = Math.round(29 * pr(f, 10, 80, Easing.out(Easing.quad)));
  const pulse = 1 + 0.05 * Math.sin(f / 6) * pr(f, 80, 90);
  const groups = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <Jungle f={f} mood="night" seed={17} glow={{ x: 540, y: 520, r: 700, a: 0.5 }} ground={false} fronds shafts={2} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.35)" }} />
      <Svg>
        {groups.map((gi) => {
          const m = clamp(n - gi * 5, 0, 5);
          const gx = 150 + (gi % 5) * 168; const gy = 860 + Math.floor(gi / 5) * 170;
          return (
            <g key={gi} stroke="#e9dfb4" strokeWidth={10} strokeLinecap="round" opacity={0.92}>
              {Array.from({ length: Math.min(4, m) }, (_, i) => <line key={i} x1={gx + i * 34 + (R(60, gi * 5 + i) - 0.5) * 6} y1={gy} x2={gx + i * 34 + (R(61, gi * 5 + i) - 0.5) * 8} y2={gy + 118} />)}
              {m >= 5 && <line x1={gx - 14} y1={gy + 100} x2={gx + 128} y2={gy + 16} />}
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", left: 0, top: 210, width: W, textAlign: "center", transform: `scale(${pulse})`, fontFamily: FONT_H, fontWeight: 800, fontSize: 400, lineHeight: 1, color: "#ffe56a", WebkitTextStroke: "9px #1a1204", paintOrder: "stroke fill", textShadow: "0 0 60px rgba(227,185,9,.45)" }}>{n}</div>
      <Big text="Tahun" f={f} a={12} y={640} size={150} color={C.cream} />
      <Dust f={f} n={30} seed={27} />
    </>
  );
};

/** 18 · 74,3–81,2 dtk — Hiroo Onoda memberi hormat */
const S18: React.FC<{ f: number }> = ({ f }) => {
  const ring = pr(f, 21, 60, Easing.out(Easing.quad));
  return (
    <>
      <Jungle f={f} mood="dawn" seed={18} glow={{ x: 540, y: 640, r: 950, a: 1 }} ground={false} fronds shafts={5} />
      <Svg>
        <Rays x={540} y={640} f={f} n={16} len={1600} />
        <circle cx={540} cy={250} r={ring * 760} fill="none" stroke={C.goldLit} strokeWidth={10 * (1 - ring)} opacity={(1 - ring) * 0.8} />
      </Svg>
      <Layer d={0.9}>
        <Svg>
          <Ground y={1170} f={f} color="#0b1708" lit="rgba(255,210,80,.4)" />
          <ellipse cx={540} cy={1178} rx={210} ry={20} fill="#000" opacity={0.45} />
          <Figure id="s18" x={540} y={338} s={0.84} pose={poseSalute(f, pr(f, 6, 32, eio))} expr="resolute" glove worn={0.2} blink={blinkAt(f, 110, 40)} />
        </Svg>
      </Layer>
      <Big text="Hiroo Onoda" f={f} a={21} y={168} size={116} />
      <Dust f={f} n={40} seed={28} color="#ffe27a" />
    </>
  );
};

/* ═════════════════════ KOMPOSISI UTAMA ═════════════════════ */
export const ClaudeScene: React.FC = () => {
  const g = useCurrentFrame();
  const endFade = interpolate(g, [TOTAL - 40, TOTAL - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <GFrame.Provider value={g}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {USE_AUDIO && <Audio src={staticFile(VO_FILE)} />}
        {USE_AUDIO && (
          <Audio
            src={staticFile(MUSIC_FILE)}
            volume={(fr: number) => clamp(fr / 60) * clamp((TOTAL - fr) / 90) * Math.max(0, MUSIC_LOUD - MUSIC_DUCK * speaking(fr))}
          />
        )}
        <SceneBox first a={0} b={3.5} zoom={0.22} panX={-30} shake={1.6}>{(f) => <S1 f={f} />}</SceneBox>
        <SceneBox a={3.5} b={7.7} zoom={0.02} shake={0.6}>{(f) => <S2 f={f} />}</SceneBox>
        <SceneBox a={7.7} b={11.9} zoom={0.14} panY={-20} shake={2.2}>{(f) => <S3 f={f} />}</SceneBox>
        <SceneBox a={11.9} b={17.4} zoom={0.08} panX={-20} shake={1.4}>{(f) => <S4 f={f} />}</SceneBox>
        <SceneBox a={17.4} b={20.7} zoom={0.06} shake={0.8}>{(f) => <S5 f={f} />}</SceneBox>
        <SceneBox a={20.7} b={26.5} zoom={0.13} shake={0.8}>{(f) => <S6 f={f} />}</SceneBox>
        <SceneBox a={26.5} b={32.6} zoom={0.07} shake={1.2}>{(f) => <S7 f={f} />}</SceneBox>
        <SceneBox a={32.6} b={35.6} zoom={0.1} panX={-20} shake={1}>{(f) => <S8 f={f} />}</SceneBox>
        <SceneBox a={35.6} b={37.85} zoom={0.09} shake={1.2}>{(f) => <S9 f={f} />}</SceneBox>
        <SceneBox a={37.85} b={40.45} zoom={0.09} panY={-20} shake={1.4}>{(f) => <S10 f={f} />}</SceneBox>
        <SceneBox a={40.45} b={43.1} zoom={0.08} panX={-30} shake={1}>{(f) => <S11 f={f} />}</SceneBox>
        <SceneBox a={43.1} b={51.7} zoom={0.07} shake={0.8}>{(f) => <S12 f={f} />}</SceneBox>
        <SceneBox a={51.7} b={54.7} zoom={0.14} shake={2.4}>{(f) => <S13 f={f} />}</SceneBox>
        <SceneBox a={54.7} b={58.7} zoom={0.08} shake={0.8}>{(f) => <S14 f={f} />}</SceneBox>
        <SceneBox a={58.7} b={66.7} zoom={0.1} shake={0.6}>{(f) => <S15 f={f} />}</SceneBox>
        <SceneBox a={66.7} b={69.6} zoom={0.07} panY={-16} shake={0.8}>{(f) => <S16 f={f} />}</SceneBox>
        <SceneBox a={69.6} b={74.3} zoom={0.05} shake={0.6}>{(f) => <S17 f={f} />}</SceneBox>
        <SceneBox a={74.3} b={TOTAL / FPS} zoom={0.1} shake={0.5}>{(f) => <S18 f={f} />}</SceneBox>
        <Post g={g} />
        <Subtitle g={g} />
        <AbsoluteFill style={{ backgroundColor: "#000", opacity: endFade, pointerEvents: "none" }} />
      </AbsoluteFill>
    </GFrame.Provider>
  );
};