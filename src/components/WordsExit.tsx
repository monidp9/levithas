import type { MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { strings } from "../content/strings";
import { stopCourse } from "../lib/flow";
import { storage } from "../lib/storage";
import { stopWhistleCourse } from "../lib/whistleFlow";
import { HomeIcon } from "./HomeIcon";

const t = strings.words;

type Props = {
  /** Runs before following the link, and may stop it. */
  onLeave?: (event: MouseEvent, to: string) => void;
};

/**
 * Home: goes back to the Skills page, from Words Master and Cheerful Whistles. A round not yet
 * submitted is dropped, and leaving an unfinished Course sends it back to its first slide.
 */
export function WordsExit({ onLeave }: Props) {
  const { pathname } = useLocation();
  const stop = (event: MouseEvent) => {
    onLeave?.(event, "/skills");
    if (event.defaultPrevented) return;
    if (pathname === "/words/course") storage.update(stopCourse);
    if (pathname === "/whistles/course") storage.update(stopWhistleCourse);
  };

  return (
    <Link className="words-exit" to="/skills" aria-label={t.exitLabel} onClick={stop}>
      <HomeIcon />
    </Link>
  );
}
