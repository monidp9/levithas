import { useState } from "react";
import { Outlet } from "react-router-dom";
import { WordsBar } from "../components/WordsBar";

/** Shell for Words Master: the bar stays mounted across steps so the clock never restarts. */
export function WordsLayout() {
  const [examRunning, setExamRunning] = useState(false);

  return (
    <main className="words page-in">
      <WordsBar examRunning={examRunning} />
      <Outlet context={setExamRunning} />
    </main>
  );
}
