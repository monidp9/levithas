import { useState } from "react";
import { Outlet } from "react-router-dom";
import { WhistlesBar } from "../components/WhistlesBar";

/** Shell for Cheerful Whistles: the bar stays mounted across steps. */
export function WhistlesLayout() {
  const [examRunning, setExamRunning] = useState(false);

  return (
    <main className="words page-in">
      <WhistlesBar examRunning={examRunning} />
      <Outlet context={setExamRunning} />
    </main>
  );
}
