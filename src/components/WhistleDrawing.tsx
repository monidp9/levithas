export type WhistleDrawingName = "breath" | "lips" | "tongue" | "air" | "hold";

type Props = { drawing: WhistleDrawingName };

const WAVES = [118, 146, 174];

/** Line drawings for the Cheerful Whistles slides. Decorative: the text beside them says everything they show. */
export function WhistleDrawing({ drawing }: Props) {
  return (
    <svg className="course-drawing" viewBox="0 0 240 160" aria-hidden="true">
      {drawing === "breath" ? (
        <>
          <ellipse className="course-drawing-soft" cx="70" cy="80" rx="30" ry="22" />
          <circle className="course-drawing-accent" cx="70" cy="80" r="6" />
          {WAVES.map((x, i) => (
            <path key={x} d={`M${x} ${62 - i * 10}Q${x + 14} 80 ${x} ${98 + i * 10}`} />
          ))}
          <path d="M212 34V64" />
          <circle className="course-drawing-accent" cx="205" cy="66" r="7" />
        </>
      ) : null}
      {drawing === "lips" ? (
        <>
          <ellipse className="course-drawing-soft" cx="120" cy="80" rx="58" ry="40" />
          <ellipse className="course-drawing-muted" cx="120" cy="80" rx="32" ry="24" />
          <circle className="course-drawing-accent" cx="120" cy="80" r="7" />
          <path className="course-drawing-route" d="M62 80H88M152 80H178" />
        </>
      ) : null}
      {drawing === "tongue" ? (
        <>
          <path d="M30 50H190C204 50 212 60 212 72" />
          <path d="M30 128H176C192 128 204 118 206 104" />
          {[150, 166, 182].map((x) => (
            <rect key={x} className="course-drawing-soft" x={x} y="50" width="12" height="14" />
          ))}
          <rect className="course-drawing-soft" x="176" y="112" width="12" height="16" />
          <path className="course-drawing-muted" d="M40 128C52 86 126 78 170 112L172 128Z" />
          <circle className="course-drawing-accent" cx="170" cy="114" r="6" />
          <path d="M212 72C222 78 222 98 206 104" />
        </>
      ) : null}
      {drawing === "air" ? (
        <>
          <ellipse className="course-drawing-soft" cx="44" cy="80" rx="22" ry="18" />
          <circle className="course-drawing-accent" cx="44" cy="80" r="5" />
          {[64, 80, 96].map((y) => (
            <path key={y} className="course-drawing-route" d={`M76 ${y}C100 ${y - 10} 124 ${y + 10} 148 ${y}`} />
          ))}
          <path d="M196 36V74" />
          <circle className="course-drawing-accent" cx="189" cy="76" r="8" />
          <path d="M196 36L214 44" />
        </>
      ) : null}
      {drawing === "hold" ? (
        <>
          <rect className="course-drawing-soft" x="70" y="20" width="44" height="120" />
          <rect className="course-drawing-accent course-drawing-tint" x="71" y="52" width="42" height="87" />
          <rect x="70" y="20" width="44" height="120" />
          <path className="course-drawing-route" d="M58 68H126" />
          <rect className="course-drawing-accent course-drawing-tint" x="146" y="88" width="50" height="8" />
          <rect x="146" y="88" width="68" height="8" />
        </>
      ) : null}
    </svg>
  );
}
