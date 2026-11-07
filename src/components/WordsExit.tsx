import { Link } from "react-router-dom";
import { strings } from "../content/strings";
import { Arrow } from "./Arrow";

/** Leaves Words Master for the Skills page. Anything not yet submitted is dropped. */
export function WordsExit() {
  return (
    <Link className="words-exit" to="/skills">
      <Arrow back /> {strings.words.exit}
    </Link>
  );
}
