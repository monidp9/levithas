import { Link, useLocation } from "react-router-dom";
import { strings } from "../content/strings";
import { stopCourse } from "../lib/flow";
import { storage } from "../lib/storage";
import { HomeIcon } from "./HomeIcon";

const t = strings.words;

/**
 * Home: goes back to the Skills page. A round not yet submitted is dropped,
 * and leaving an unfinished Course sends it back to its first slide.
 */
export function WordsExit() {
  const { pathname } = useLocation();
  const stop = () => {
    if (pathname === "/words/course") storage.update(stopCourse);
  };

  return (
    <Link className="words-exit" to="/skills" aria-label={t.exitLabel} onClick={stop}>
      <HomeIcon />
    </Link>
  );
}
