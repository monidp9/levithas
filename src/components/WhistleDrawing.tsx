export type WhistleDrawingName = "breath" | "tongue" | "fingers" | "air" | "hold";

type Props = { drawing: WhistleDrawingName };

/** One note in ink, its head in oxblood with a small shadow: (x, y) is the centre of the head. */
function Note({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  const r = 8 * size;
  const top = y - 44 * size;
  const tilt = `rotate(-20 ${x} ${y})`;
  return (
    <>
      <ellipse className="course-drawing-shade" cx={x + 3} cy={y + 4} rx={r} ry={r * 0.72} transform={tilt} />
      <path d={`M${x + r - 1} ${y - 2}V${top}C${x + r + 6} ${top + 8 * size} ${x + r + 16} ${top + 12 * size} ${x + r + 12} ${top + 26 * size}`} />
      <ellipse className="course-drawing-accent" cx={x} cy={y} rx={r} ry={r * 0.72} transform={tilt} />
    </>
  );
}

/** The head in profile from the Words Master Course, moved left to leave room for the sound. */
const HEAD =
  "M48 150V124C26 112 16 92 18 70C21 38 48 16 82 16C118 16 144 42 144 74C144 80 146 84 150 90L158 104C160 108 158 111 154 112L146 114V128C146 138 138 142 128 141L110 139V150";

const STEADY_WAVE = Array.from({ length: 4 }, () => "q8 -16 16 0q8 16 16 0").join("");

/*
 * The tongue and fingers drawings are traced from the user's sketches, in the sketch's own
 * pixels and scaled down into the 240 x 160 box, so the stroke is scaled up to match.
 */
const TONGUE_SCALE = 0.189;
const FINGERS_SCALE = 0.175;

const TONGUE_LINES = [
  "M355 108C362 95 362 80 345 77C300 70 230 90 170 120C100 160 55 200 47 250C45 300 20 360 12 420C5 500 30 570 80 615C120 650 170 660 195 655C215 645 212 610 205 580C198 545 190 515 186 492",
  "M355 108C280 115 180 150 120 205C80 240 60 270 58 300C60 360 70 410 88 440",
  "M210 165C250 185 280 230 300 245C330 250 350 230 370 232C400 232 418 245 418 270C418 330 390 380 360 430C335 465 300 490 260 492C230 492 200 490 185 490",
  "M88 440C105 460 115 490 130 515C145 530 150 560 165 562C180 560 188 535 185 492",
  "M118 205C125 235 150 262 190 275",
  "M240 142H295L297 128",
  "M422 247C520 245 620 260 700 300C760 330 790 390 818 410L843 418",
  "M420 267C470 265 510 300 540 340C570 390 590 440 610 460L635 475C660 560 670 640 690 700C700 750 715 780 718 805",
  "M365 428C365 480 375 540 400 590C430 650 440 700 442 808",
  "M670 563C720 590 735 640 745 690C755 730 770 750 792 752",
  "M830 742C800 752 770 780 768 815",
  "M845 420C900 500 940 580 970 660C1000 740 1030 800 1050 832",
  "M843 412C840 340 820 250 818 170C815 120 830 82 870 82C910 82 935 110 950 170C975 250 1000 330 1020 420C1040 500 1060 520 1060 565",
  "M848 372L905 328",
  "M995 280C993 230 1000 195 1020 177",
  "M628 392C628 410 625 420 618 424",
];

const FINGERS_LINES = [
  "M22 187C80 120 150 45 210 18C250 5 290 12 320 40C345 62 370 72 400 78C440 86 470 100 500 125C530 150 550 175 560 195C575 230 590 270 598 305V405C598 450 593 490 592 520",
  "M165 297C190 297 205 320 225 335C260 360 300 372 340 378C380 383 420 395 470 410C510 430 545 460 555 495C560 520 558 555 548 580C540 600 532 615 528 625",
  "M528 625C510 645 490 655 460 655C410 655 370 640 320 625C300 618 280 605 258 604",
  "M258 604C235 620 210 645 190 655C175 660 165 680 140 686",
  "M137 700C120 725 90 740 60 745C35 750 20 765 10 778",
  "M65 905C90 880 120 860 150 845C170 830 185 800 210 775C230 760 260 755 270 735C290 725 320 735 335 712C345 698 352 693 355 697C380 705 410 705 433 700C445 715 470 730 500 750C520 760 525 765 528 775C545 790 575 805 605 805C630 800 640 780 640 750C640 700 635 680 610 660C580 640 560 630 540 625",
  "M555 180C580 195 610 215 650 230C690 245 715 260 740 310C760 330 790 340 810 380C825 410 822 450 812 475C800 495 780 495 740 490C720 482 700 465 680 452C660 440 640 425 615 405",
  "M600 420C640 450 690 480 730 505C760 530 775 560 778 600C780 640 770 665 740 668C700 668 670 660 650 640C635 625 630 612 632 598",
  "M632 598C620 596 605 597 595 598",
  "M610 495C605 520 600 550 598 575C596 590 585 595 570 590C560 585 560 578 565 575",
  "M166 176C170 220 180 260 188 290",
  "M330 140C345 200 360 260 380 310C395 330 420 340 450 340",
  "M470 160C460 200 458 260 462 310C468 350 475 380 482 410",
  "M480 385C490 360 510 335 530 320",
  "M662 304C670 350 680 400 688 450",
];

/** Simple drawings for the Cheerful Whistles slides. Decorative: the text beside them says everything they show. */
export function WhistleDrawing({ drawing }: Props) {
  return (
    <svg className="course-drawing" viewBox="0 0 240 160" aria-hidden="true">
      {drawing === "breath" ? (
        <>
          <path className="course-drawing-soft" d={HEAD} />
          <path className="course-drawing-shade" d="M50 125C70 134 92 138 110 139V150H50Z" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${164 + i * 14} ${110 - i * 8}Q${172 + i * 14} 121 ${164 + i * 14} ${132 + i * 8}`} />
          ))}
          <Note x={210} y={70} />
        </>
      ) : null}
      {drawing === "tongue" ? (
        <g transform={`translate(18 0) scale(${TONGUE_SCALE})`} strokeWidth={2.5 / TONGUE_SCALE}>
          {/* The lip, around the tongue and the lower tooth. */}
          <path
            className="course-drawing-muted course-drawing-tint"
            d="M355 108C362 95 362 80 345 77C300 70 230 90 170 120C100 160 55 200 47 250C45 300 20 360 12 420C5 500 30 570 80 615C120 650 170 660 195 655C215 645 212 610 205 580C198 545 190 515 186 492C188 535 180 560 165 562C150 560 145 530 130 515C115 490 105 460 88 440C70 410 60 360 58 300C60 270 80 240 120 205C180 150 280 115 355 108Z"
          />
          <path
            className="course-drawing-soft course-drawing-tint"
            d="M210 165C250 185 280 230 300 245C330 250 350 230 370 232C400 232 418 245 418 270C418 330 390 380 360 430C335 465 300 490 260 492C230 492 200 490 185 490C150 488 110 470 88 440C70 410 60 360 58 300C60 270 80 240 120 205C150 180 185 165 210 165Z"
          />
          <path className="course-drawing-shade" d="M418 270C418 330 390 380 360 430C335 465 300 490 260 492C305 462 340 425 362 380C382 340 400 300 418 270Z" />
          <path className="course-drawing-shade" d="M47 250C45 300 20 360 12 420C5 500 30 570 80 615C50 560 40 500 44 430C48 360 52 300 47 250Z" />
          <path className="course-drawing-shade" d="M420 267C470 265 510 300 540 340C570 390 590 440 610 460C570 440 545 395 520 355C495 315 465 285 420 280Z" />
          <path
            className="course-drawing-accent"
            d="M735 12C760 60 765 120 745 150C730 172 704 198 676 214L678 245C640 235 600 220 568 203C590 178 612 150 636 124C646 134 656 140 664 138C700 100 726 60 735 12Z"
          />
          {TONGUE_LINES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      ) : null}
      {drawing === "fingers" ? (
        <g transform={`translate(47 0) scale(${FINGERS_SCALE})`} strokeWidth={2.5 / FINGERS_SCALE}>
          <path className="course-drawing-shade" d="M470 410C510 430 545 460 555 495C560 520 558 555 548 580C540 600 532 615 528 625C536 590 542 550 536 515C528 470 502 438 470 410Z" />
          <path className="course-drawing-shade" d="M528 775C545 790 575 805 605 805C630 800 640 780 640 750C626 778 600 790 572 788C552 786 538 782 528 775Z" />
          <path className="course-drawing-shade" d="M810 380C825 410 822 450 812 475C800 495 780 495 740 490C774 480 798 462 804 432C808 412 808 396 810 380Z" />
          <path className="course-drawing-shade" d="M778 600C780 640 770 665 740 668C700 668 670 660 650 640C690 652 726 650 750 640C768 630 776 616 778 600Z" />
          {FINGERS_LINES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      ) : null}
      {drawing === "air" ? (
        <>
          {[64, 80, 96].map((y) => (
            <path key={y} className="course-drawing-route" d={`M24 ${y}H112`} />
          ))}
          <ellipse className="course-drawing-shade" cx="174" cy="149" rx="30" ry="5" />
          <rect className="course-drawing-soft" x="154" y="96" width="28" height="52" />
          <rect className="course-drawing-shade" x="172" y="97" width="9" height="50" />
          <path d="M168 96V88" />
          <path className="course-drawing-accent" d="M168 88C160 80 160 66 174 50C178 64 186 74 176 86C173 88 170 89 168 88Z" />
        </>
      ) : null}
      {drawing === "hold" ? (
        <>
          <Note x={40} y={110} size={1.4} />
          <path d={`M78 80${STEADY_WAVE}`} />
        </>
      ) : null}
    </svg>
  );
}
