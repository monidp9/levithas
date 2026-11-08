type Props = {
  drawing: "mind" | "palace" | "story" | "route";
};

const STORY_ROWS = [32, 56, 80, 104, 128];
const STORY_STOPS = [
  { x: 146, y: 128 },
  { x: 214, y: 104 },
  { x: 150, y: 80 },
  { x: 214, y: 56 },
  { x: 146, y: 32 },
];

const ROUTE_ROOMS = [
  { n: 1, x: 70, y: 47 },
  { n: 2, x: 170, y: 47 },
  { n: 3, x: 170, y: 113 },
  { n: 4, x: 70, y: 113 },
];

/** Line drawings for the Course slides. Decorative: the text beside them says everything they show. */
export function CourseDrawing({ drawing }: Props) {
  return (
    <svg className="course-drawing" viewBox="0 0 240 160" aria-hidden="true">
      {drawing === "mind" ? (
        <>
          <path d="M88 150V124C66 112 56 92 58 70C61 38 88 16 122 16C158 16 184 42 184 74C184 80 186 84 190 90L198 104C200 108 198 111 194 112L186 114V128C186 138 178 142 168 141L150 139V150" />
          <path d="M94 72L122 48L150 72Z" />
          <rect x="102" y="72" width="40" height="32" />
          <rect className="course-drawing-accent" x="116" y="86" width="12" height="18" />
        </>
      ) : null}
      {drawing === "palace" ? (
        <>
          <path d="M120 14L216 54H24Z" />
          <circle className="course-drawing-accent" cx="120" cy="40" r="6" />
          <rect x="32" y="54" width="176" height="10" />
          {[47, 91, 135, 179].map((x) => (
            <rect key={x} x={x} y="64" width="14" height="66" />
          ))}
          <rect className="course-drawing-accent" x="110" y="96" width="20" height="34" />
          <rect x="32" y="130" width="176" height="8" />
          <rect x="20" y="138" width="200" height="8" />
        </>
      ) : null}
      {drawing === "story" ? (
        <>
          {STORY_ROWS.map((y) => (
            <path key={y} d={`M20 ${y}H84`} />
          ))}
          <path d="M98 80H124M116 72L124 80L116 88" />
          <path
            className="course-drawing-route"
            d="M146 128C170 128 214 124 214 104C214 84 150 100 150 80C150 60 214 76 214 56C214 36 170 32 146 32"
          />
          {STORY_STOPS.map(({ x, y }) => (
            <circle key={y} className="course-drawing-accent" cx={x} cy={y} r="7" />
          ))}
        </>
      ) : null}
      {drawing === "route" ? (
        <>
          <rect x="20" y="14" width="200" height="132" />
          <path d="M120 14V34M120 60V100M120 126V146M20 80H150M190 80H220" />
          <path className="course-drawing-route" d="M70 47H170V113H70" />
          {ROUTE_ROOMS.map(({ n, x, y }) => (
            <g key={n}>
              <circle className="course-drawing-accent" cx={x} cy={y} r="12" />
              <text x={x} y={y}>
                {n}
              </text>
            </g>
          ))}
        </>
      ) : null}
    </svg>
  );
}
