import type { ReactNode } from "react";

/** Cut-paper landmarks for the story. Each is drawn in a 600 x 420 box and stands on y = 420. */
const C = { teal: "#2f6b66", deep: "#1f4b47", terra: "#b4532a", rust: "#8e3f1f", must: "#d99a2b", sand: "#d9c4a0", paper: "#fbf8f1", ink: "#221d17", stone: "#b79a70" };

const Box = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 600 420" className="h-full w-auto max-w-none overflow-visible" style={{ filter: "drop-shadow(3px 4px 0 rgba(34,29,23,.12))" }} aria-hidden>{children}</svg>
);

/** Charminar, Hyderabad */
export const Charminar = () => (
  <Box>
    {[150, 410].map((x) => (
      <g key={x}>
        <rect x={x} y={110} width={40} height={310} fill={C.stone} />
        {[110, 180, 262].map((y) => <rect key={y} x={x - 8} y={y} width={56} height={12} fill={C.rust} />)}
        <path d={`M${x} 110 q20 -52 40 0z`} fill={C.terra} /><rect x={x + 18} y={62} width={4} height={26} fill={C.ink} />
      </g>
    ))}
    <rect x={190} y={190} width={220} height={230} fill={C.sand} />
    <path d="M232 420 V318 q68 -92 136 0 V420z" fill={C.deep} />
    <rect x={190} y={236} width={220} height={10} fill={C.rust} />
    {[206, 242, 278, 314, 350, 386].map((x) => <path key={x} d={`M${x - 6} 236 v-22 q8 -14 16 0 v22z`} fill={C.terra} />)}
    {[222, 288, 354].map((x) => <path key={x} d={`M${x} 190 v-18 q12 -18 24 0 v18z`} fill={C.stone} />)}
  </Box>
);

/** Konda Reddy fort, Kurnool */
export const Fort = () => (
  <Box>
    <path d="M196 420 L214 150 H386 L404 420z" fill={C.terra} />
    <path d="M214 150 H386 L389 196 H211z" fill={C.rust} />
    {[212, 244, 276, 308, 340, 368].map((x) => <rect key={x} x={x} y={130} width={20} height={24} fill={C.terra} />)}
    <path d="M268 420 v-70 q32 -44 64 0 v70z" fill={C.ink} />
    {[[248, 236], [330, 236], [290, 286]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y + 34} v-22 q10 -14 20 0 v22z`} fill={C.deep} />)}
    <rect x={270} y={92} width={60} height={40} fill={C.sand} /><path d="M262 92 q38 -40 76 0z" fill={C.must} />
    <path d="M40 420 V330 H196 V420z" fill={C.stone} /><path d="M404 420 V340 H560 V420z" fill={C.stone} />
    {[40, 72, 104, 136, 168].map((x) => <rect key={x} x={x} y={314} width={18} height={18} fill={C.stone} />)}
    {[412, 444, 476, 508, 540].map((x) => <rect key={x} x={x} y={324} width={18} height={18} fill={C.stone} />)}
  </Box>
);

/** Durgam Cheruvu cable bridge and the offices around it, Hyderabad */
export const CableBridge = () => (
  <Box>
    {[[20, 230, 70, C.deep], [98, 280, 58, C.stone], [440, 210, 76, C.teal], [524, 270, 60, C.stone]].map(([x, y, w, f]) => (
      <g key={String(x)}><rect x={Number(x)} y={Number(y)} width={Number(w)} height={420 - Number(y)} fill={String(f)} />
        {Array.from({ length: 5 }, (_, r) => <rect key={r} x={Number(x) + 10} y={Number(y) + 16 + r * 26} width={Number(w) - 20} height={8} fill={C.paper} opacity=".55" />)}</g>
    ))}
    <path d="M0 372 q300 -44 600 0 v14 q-300 -44 -600 0z" fill={C.ink} />
    <path d="M288 392 L296 104 h10 L314 392z" fill={C.terra} />
    <g stroke={C.ink} strokeWidth="2" opacity=".7">
      {[40, 90, 140, 190, 240].map((x, i) => <path key={x} d={`M301 ${116 + i * 22} L${x} ${365 - i * 5}`} />)}
      {[560, 510, 460, 410, 360].map((x, i) => <path key={x} d={`M301 ${116 + i * 22} L${x} ${365 - i * 5}`} />)}
    </g>
    <path d="M0 398 h600 v22 H0z" fill="#6fa7a1" />
  </Box>
);

/** Gopuram, palms and the sea, Chennai */
export const Gopuram = () => (
  <Box>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const w = 200 - i * 24, y = 340 - i * 44;
      return (
        <g key={i}>
          <rect x={300 - w / 2} y={y} width={w} height={44} fill={[C.terra, C.must, C.teal][i % 3]} />
          <rect x={300 - w / 2 - 6} y={y} width={w + 12} height={8} fill={C.rust} />
          {Array.from({ length: Math.max(2, 6 - i) }, (_, k, n = Math.max(2, 6 - i)) => <path key={k} d={`M${300 - w / 2 + 10 + (k * (w - 20)) / n} ${y + 42} v-18 q7 -10 14 0 v18z`} fill={C.paper} opacity=".8" />)}
        </g>
      );
    })}
    <path d="M256 120 q44 -46 88 0z" fill={C.must} />{[272, 300, 328].map((x) => <rect key={x} x={x - 2} y={78} width={4} height={22} fill={C.ink} />)}
    <rect x={196} y={384} width={208} height={36} fill={C.stone} /><path d="M276 420 v-30 q24 -26 48 0 v30z" fill={C.ink} />
    {[[92, 220], [520, 250]].map(([x, y]) => (
      <g key={x}><path d={`M${x} 420 q-10 -100 8 ${y - 420} h8 q-16 100 2 ${420 - y}z`} fill={C.rust} />
        {[-70, -35, 0, 35, 70].map((a) => <path key={a} d={`M${x + 10} ${y} q34 -34 74 -4 q-40 -6 -74 4z`} transform={`rotate(${a - 90} ${x + 10} ${y})`} fill={C.teal} />)}</g>
    ))}
  </Box>
);

/** Glass towers and the metro viaduct, Gurugram */
export const Towers = () => (
  <Box>
    {[[60, 150, 84, C.deep], [160, 90, 70, C.teal], [246, 190, 96, C.terra], [358, 60, 78, C.deep], [452, 160, 90, C.teal]].map(([x, y, w, f], i) => (
      <g key={String(x)}>
        <path d={i % 2 ? `M${x} 420 V${Number(y) + 34} L${Number(x) + Number(w)} ${y} V420z` : `M${x} 420 V${y} h${w} V420z`} fill={String(f)} />
        {Array.from({ length: 7 }, (_, r) => [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={Number(x) + 12 + c * ((Number(w) - 20) / 3)} y={Number(y) + 50 + r * 30} width={(Number(w) - 34) / 3} height={14} fill={(r * 3 + c + i) % 4 ? "#f3d38a" : C.ink} opacity={(r * 3 + c + i) % 4 ? 0.85 : 0.35} />
        )))}
      </g>
    ))}
    <rect y={344} width={600} height={16} fill={C.paper} />{[50, 200, 350, 500].map((x) => <rect key={x} x={x} y={360} width={22} height={60} fill={C.sand} />)}
    <g><rect x={120} y={314} width={210} height={30} rx={8} fill={C.must} />{[132, 168, 204, 240, 276].map((x) => <rect key={x} x={x} y={320} width={24} height={12} fill={C.ink} />)}</g>
  </Box>
);

/** A quiet desk at night with a lit window */
export const NightRoom = () => (
  <Box>
    <rect x={10} y={60} width={580} height={360} fill="#2d2720" /><rect x={110} y={96} width={120} height={130} fill="#3c5d63" />
    <circle cx={196} cy={132} r={18} fill="#f3e3b4" /><path d="M170 96 v130 M110 161 h120" stroke="#221d17" strokeWidth="6" />
    <rect x={10} y={400} width={580} height={20} fill={C.rust} />
    <path d="M430 60 v62" stroke="#5e5548" strokeWidth="4" /><path d="M396 146 q34 -48 68 0z" fill={C.must} /><path d="M400 146 L340 400 H520 L460 146z" fill="#f3d38a" opacity=".08" />
  </Box>
);

/** The platform sign at the last stop */
export const Platform = () => (
  <Box>
    <rect x={40} y={180} width={520} height={14} fill={C.rust} /><path d="M20 180 L70 136 H530 L580 180z" fill={C.terra} />
    {[80, 500].map((x) => <rect key={x} x={x} y={194} width={16} height={226} fill={C.ink} />)}
    <rect x={170} y={214} width={260} height={74} fill={C.must} stroke={C.ink} strokeWidth="5" />
    <text x={300} y={246} textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="27" fill={C.ink}>Your team</text>
    <text x={300} y={273} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="15" fill={C.ink}>2027</text>
    <path d="M214 194 v20 M386 194 v20" stroke={C.ink} strokeWidth="5" />
    <rect x={120} y={374} width={120} height={10} fill={C.teal} /><path d="M134 384 v36 M226 384 v36" stroke={C.teal} strokeWidth="8" />
  </Box>
);
