/*
 * A TTC bus on the 32 Eglinton for the Weather tab's street, side on, heading right: a
 * modern low-floor bus, white with a black window band and the red stripe along the
 * bottom, two glass doors, a tall windshield and an amber destination sign, its windows
 * lit. Crunched into a tiny bitmap like everything else and run along the road now and
 * then.
 */

export const BUS_W = 400;
export const BUS_H = 112;
/** How big it runs in the street, in scene units: true to size beside Jane, so it hides her as it passes. */
export const BUS_SCENE_H = 256;
export const BUS_SCENE_W = (BUS_W / BUS_H) * BUS_SCENE_H;

export function BusArt() {
  const lit = '#ffd88a';
  const front = BUS_W - 12;
  // the side windows, between the doors
  const windows = [
    [40, 74],
    [78, 112],
    [158, 192],
    [196, 230],
    [234, 268],
    [272, 306],
  ];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${BUS_W} ${BUS_H}`}>
      {/* the roof pods: air conditioning and the like */}
      <rect x={60} y={8} width={110} height={10} rx={4} fill="#d8dadc" />
      <rect x={200} y={10} width={60} height={8} rx={3} fill="#d0d2d4" />
      {/* the body: white, squared off, the front a little rounded */}
      <path d={`M12,18 L${front - 14},18 Q${front},18 ${front},34 L${front},96 L12,96 Q8,96 8,90 L8,24 Q8,18 12,18 Z`} fill="#f2f2f0" />
      {/* the black window band, the side windows lit, and the tall windshield */}
      <rect x={14} y={30} width={front - 20} height={36} rx={4} fill="#1b1d22" />
      {windows.map(([a, b]) => (
        <rect key={a} x={a} y={33} width={b - a} height={30} rx={2} fill={lit} opacity={0.9} />
      ))}
      <path d={`M${front - 22},30 L${front - 2},30 L${front - 2},74 L${front - 22},74 Z`} fill="#1b1d22" />
      <path d={`M${front - 19},34 L${front - 5},34 L${front - 5},70 L${front - 19},70 Z`} fill={lit} opacity={0.75} />
      {/* the destination sign over the windshield: an amber "32 EGLINTON" glow */}
      <rect x={front - 52} y={21} width={46} height={8} rx={1.5} fill="#111" />
      <rect x={front - 50} y={23} width={42} height={4} fill="#f2a43a" opacity={0.9} />
      {/* two glass doors: one at the front, one in the middle */}
      {[front - 52, 118].map((x) => (
        <g key={x}>
          <rect x={x} y={32} width={34} height={64} fill="#2a2e34" />
          <rect x={x + 3} y={35} width={13} height={58} fill={lit} opacity={0.7} />
          <rect x={x + 18} y={35} width={13} height={58} fill={lit} opacity={0.7} />
        </g>
      ))}
      {/* the red stripe along the bottom, and the TTC's name on it */}
      <rect x={8} y={76} width={front - 8} height={12} fill="#da251d" />
      <rect x={8} y={88} width={front - 8} height={8} fill="#2a2a2a" />
      {/* lights: headlight and the rear lamp */}
      <rect x={front - 8} y={80} width={8} height={6} rx={2} fill="#fff6c8" />
      <rect x={8} y={78} width={5} height={8} rx={1} fill="#ff4030" />
      {/* wheels in their arches */}
      {[64, 300].map((x) => (
        <g key={x}>
          <path d={`M${x - 22},96 A22,22 0 0 1 ${x + 22},96 Z`} fill="#2a2a2a" />
          <circle cx={x} cy={98} r={14} fill="#151515" />
          <circle cx={x} cy={98} r={6} fill="#8a8e94" />
        </g>
      ))}
    </svg>
  );
}
