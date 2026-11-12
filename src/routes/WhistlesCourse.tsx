import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { WhistleDrawing } from "../components/WhistleDrawing";
import { WHISTLE_COURSE_STEP_COUNT } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";
import { completeWhistleSlide, whistleSlideIndex } from "../lib/whistleFlow";

const t = strings.words.course;
const SLIDES = strings.whistles.course.slides;

/** Course copy marks its bold words with *asterisks*. */
function withBold(text: string) {
  return text.split("*").map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

/**
 * Cheerful Whistles, step one: short slides on how to whistle, in focus mode (see Layout).
 * Next, Back and the bar's Home are the only actions. Finishing leads on to Practice.
 */
export function WhistlesCourse() {
  const store = useStore();
  const [index, setIndex] = useState(() => whistleSlideIndex(store.whistles.courseStep));
  const heading = useRef<HTMLHeadingElement>(null);
  const shownIndex = useRef(index);

  // Back disappears on the first slide, so focus moves to the new slide's title.
  useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    heading.current?.focus();
  }, [index]);

  const slide = SLIDES[index];
  if (!slide) return null;

  const show = (next: number) => {
    setIndex(next);
    scrollToTop();
  };
  const complete = () => storage.update((s) => completeWhistleSlide(s, index));
  const isLast = index === WHISTLE_COURSE_STEP_COUNT - 1;

  return (
    <section className="words-screen course-slide">
      <span className="overline">
        <span aria-hidden="true">{t.position(index + 1, WHISTLE_COURSE_STEP_COUNT)}</span>
        <span className="visually-hidden">{t.positionLabel(index + 1, WHISTLE_COURSE_STEP_COUNT)}</span>
      </span>
      <WhistleDrawing drawing={slide.drawing} />
      <h1 ref={heading} tabIndex={-1}>
        {slide.title}
      </h1>
      <div className="course-phrases">
        {slide.phrases.map((phrase) => (
          <p key={phrase} className="words-lead">
            {withBold(phrase)}
          </p>
        ))}
      </div>

      {/* deviation: the same two-button bar as the Words Master Course. */}
      <div className="course-nav">
        {index > 0 ? (
          <button type="button" className="course-back" onClick={() => show(index - 1)}>
            <Arrow back /> {strings.common.back}
          </button>
        ) : null}
        {isLast ? (
          <Link className="button-ink" to="/whistles/practice" onClick={complete}>
            {t.finish} <Arrow />
          </Link>
        ) : (
          <button
            type="button"
            className="button-ink"
            onClick={() => {
              complete();
              show(index + 1);
            }}
          >
            {t.next} <Arrow />
          </button>
        )}
      </div>
    </section>
  );
}
