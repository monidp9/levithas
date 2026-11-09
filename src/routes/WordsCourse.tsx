import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { CourseDrawing } from "../components/CourseDrawing";
import { CourseTips } from "../components/CourseTips";
import { COURSE_STEP_COUNT } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { completeCourseSlide, courseSlideIndex } from "../lib/flow";
import { scrollToTop } from "../lib/scroll";
import { storage } from "../lib/storage";

const t = strings.words.course;

type Slide = {
  drawing: "mind" | "palace" | "story" | "stairs" | "room";
  title: string;
  phrases?: readonly string[];
  steps?: readonly { title: string; text: string }[];
  story?: string;
  closing?: string;
  tips?: readonly string[];
};

/** Course copy marks its bold words with *asterisks*. */
function withBold(text: string) {
  return text.split("*").map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));
}

const SLIDES: readonly Slide[] = t.slides;

/**
 * Words Master, step two: short slides on the Loci Technique, in focus mode (see Layout).
 * Next, Back and the bar's Stop are the only actions. Finishing leads on to Practice.
 */
export function WordsCourse() {
  const store = useStore();
  const [index, setIndex] = useState(() => courseSlideIndex(store.progress.courseStep));
  const heading = useRef<HTMLHeadingElement>(null);
  const shownIndex = useRef(index);

  // Back disappears on the first slide, so focus moves to the new slide's title.
  useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    heading.current?.focus();
  }, [index]);

  if (!store.progress.coldTestDone) return <Navigate to="/words/baseline" replace />;

  const slide = SLIDES[index];
  if (!slide) return null;

  const show = (next: number) => {
    setIndex(next);
    scrollToTop();
  };
  const complete = () => storage.update((s) => completeCourseSlide(s, index));
  const isLast = index === COURSE_STEP_COUNT - 1;

  return (
    <section className="words-screen course-slide">
      <span className="overline">
        <span aria-hidden="true">{t.position(index + 1, COURSE_STEP_COUNT)}</span>
        <span className="visually-hidden">{t.positionLabel(index + 1, COURSE_STEP_COUNT)}</span>
      </span>
      <CourseDrawing drawing={slide.drawing} />
      <h1 ref={heading} tabIndex={-1}>
        {slide.title}
      </h1>

      {slide.phrases ? (
        <div className="course-phrases">
          {slide.phrases.map((phrase) => (
            <p key={phrase} className="words-lead">
              {withBold(phrase)}
            </p>
          ))}
          {slide.story ? (
            <p className="words-lead">
              <em>{withBold(slide.story)}</em>
            </p>
          ) : null}
          {slide.closing ? <p className="words-lead">{slide.closing}</p> : null}
          {slide.tips ? <CourseTips tips={slide.tips} /> : null}
        </div>
      ) : null}

      {slide.steps ? (
        <ol className="course-steps">
          {slide.steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong> {step.text}
            </li>
          ))}
        </ol>
      ) : null}

      {/* deviation: a two-button bar pinned within thumb reach on phones, not the design's button and text link. */}
      <div className="course-nav">
        {index > 0 ? (
          <button type="button" className="course-back" onClick={() => show(index - 1)}>
            <Arrow back /> {strings.common.back}
          </button>
        ) : null}
        {isLast ? (
          <Link className="button-ink" to="/words/practice" onClick={complete}>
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
