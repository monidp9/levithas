import { Outlet } from "react-router-dom";
import { WordsBar } from "../components/WordsBar";

/** Shell for Words Master: the bar stays mounted across steps so the clock never restarts. */
export function WordsLayout() {
  return (
    <main className="words page-in">
      <WordsBar />
      <Outlet />
    </main>
  );
}
