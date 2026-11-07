import { Link } from "react-router-dom";
import { strings } from "../content/strings";

const t = strings.words;

/** Stops learning and goes back to the Skills page. Anything not yet submitted is dropped. */
export function WordsExit() {
  return (
    <Link className="words-exit" to="/skills" aria-label={t.exitLabel}>
      <span className="words-exit-icon" aria-hidden="true" />
      {t.exit}
    </Link>
  );
}
