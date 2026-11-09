type Props = {
  drawing: "mind" | "palace" | "story" | "stairs" | "room";
};

const STORY_ROWS = [32, 56, 80, 104, 128];
const STORY_STOPS = [
  { x: 146, y: 128, tone: "course-drawing-muted" },
  { x: 214, y: 104, tone: "course-drawing-accent" },
  { x: 150, y: 80, tone: "course-drawing-accent" },
  { x: 214, y: 56, tone: "course-drawing-accent" },
  { x: 146, y: 32, tone: "course-drawing-muted" },
];

const STAIR_STOPS = [
  { n: 1, x: 45, y: 105 },
  { n: 2, x: 95, y: 79 },
  { n: 3, x: 145, y: 53 },
  { n: 4, x: 195, y: 27 },
];

const ROOM_STOPS = [
  { n: 1, x: 62, y: 106 },
  { n: 2, x: 112, y: 76 },
  { n: 3, x: 158, y: 116 },
  { n: 4, x: 196, y: 84 },
];

function RouteStops({ rooms }: { rooms: readonly { n: number; x: number; y: number }[] }) {
  return (
    <>
      {rooms.map(({ n, x, y }) => (
        <g key={n}>
          <circle className="course-drawing-accent" cx={x} cy={y} r="12" />
          <text x={x} y={y}>
            {n}
          </text>
        </g>
      ))}
    </>
  );
}

/** Line drawings for the Course slides. Decorative: the text beside them says everything they show. */
export function CourseDrawing({ drawing }: Props) {
  return (
    <svg className="course-drawing" viewBox="0 0 240 160" aria-hidden="true">
      {drawing === "mind" ? (
        <>
          <path
            className="course-drawing-soft"
            d="M88 150V124C66 112 56 92 58 70C61 38 88 16 122 16C158 16 184 42 184 74C184 80 186 84 190 90L198 104C200 108 198 111 194 112L186 114V128C186 138 178 142 168 141L150 139V150"
          />
          <path d="M94 72L122 48L150 72Z" />
          <rect x="102" y="72" width="40" height="32" />
          <rect className="course-drawing-accent" x="116" y="86" width="12" height="18" />
        </>
      ) : null}
      {drawing === "palace" ? (
        <>
          <path className="course-drawing-muted" d="M120 14L216 54H24Z" />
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
          {STORY_STOPS.map(({ x, y, tone }) => (
            <circle key={y} className={tone} cx={x} cy={y} r="7" />
          ))}
        </>
      ) : null}
      {drawing === "stairs" ? (
        <>
          <rect className="course-drawing-tint course-drawing-soft" x="70" y="94" width="50" height="56" />
          <rect className="course-drawing-tint course-drawing-muted" x="170" y="42" width="50" height="108" />
          <path d="M20 150V120H70V94H120V68H170V42H220V150Z" />
          <path d="M70 120V150M120 94V150M170 68V150" />
          <RouteStops rooms={STAIR_STOPS} />
        </>
      ) : null}
      {drawing === "room" ? (
        <>
          <path d="M44 146H20V14H220V146H80" />
          <rect className="course-drawing-soft" x="150" y="14" width="70" height="44" />
          <rect x="196" y="22" width="16" height="28" />
          <rect className="course-drawing-muted" x="20" y="14" width="56" height="24" />
          <path className="course-drawing-route" d="M62 146V106L112 76L158 116L196 84" />
          <RouteStops rooms={ROOM_STOPS} />
        </>
      ) : null}
    </svg>
  );
}
