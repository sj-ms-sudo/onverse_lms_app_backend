/** Map art drawn in code. It repeats every 640px, so any number of lessons is covered. */
const W = 360, TILE = 640;
const TREES = [[24, 60], [52, 84], [16, 112], [332, 210], [306, 232], [340, 262], [30, 350], [58, 372], [326, 470], [300, 492], [22, 590], [338, 600]];
const ROCKS = [[300, 110], [40, 250], [318, 380], [60, 500]];

export function Scenery({ height }: { height: number }) {
  return (
    <svg className="scenery" width="100%" height={height} aria-hidden>
      <defs>
        <pattern id="land" width={W} height={TILE} patternUnits="userSpaceOnUse">
          <rect width={W} height={TILE} fill="#86BC35" />
          <ellipse cx="90" cy="180" rx="130" ry="70" fill="#95C83E" />
          <ellipse cx="280" cy="540" rx="140" ry="80" fill="#79AD2E" />
          {/* river and bridge */}
          <path d="M-10 420C80 380 130 450 200 420S300 300 370 320" fill="none" stroke="#5E8F25" strokeWidth="50" />
          <path d="M-10 420C80 380 130 450 200 420S300 300 370 320" fill="none" stroke="#17AFC9" strokeWidth="36" />
          <path d="M20 410q25-8 50 0M230 392q18-14 34-34" fill="none" stroke="#8BE3EE" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(112 421) rotate(12)">
            <rect x="-30" y="-30" width="60" height="60" rx="10" fill="#9A5A2A" />
            <path d="M-18-30v60M-6-30v60M6-30v60M18-30v60" stroke="#6E3D18" strokeWidth="2" />
            <path d="M-32-28h64M-32 28h64" stroke="#C9C5C0" strokeWidth="7" strokeLinecap="round" />
          </g>
          {/* cottage */}
          <g transform="translate(36 166)">
            <rect x="-22" y="0" width="44" height="30" fill="#E8D3A8" />
            <path d="M-30 4L0-24 30 4z" fill="#E4572E" />
            <rect x="-6" y="12" width="12" height="18" rx="5" fill="#6E3D18" />
          </g>
          {ROCKS.map(([x, y]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <ellipse rx="20" ry="12" fill="#9AA1AD" />
              <ellipse cx="-5" cy="-4" rx="10" ry="5" fill="#C3C8D1" />
            </g>
          ))}
          {TREES.map(([x, y]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <ellipse cy="24" rx="18" ry="6" fill="#0003" />
              <rect x="-3" y="12" width="6" height="12" fill="#6E3D18" />
              <path d="M0-30L15-4H-15z" fill="#2FA866" />
              <path d="M0-16L19 16H-19z" fill="#1E8750" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#land)" />
    </svg>
  );
}
