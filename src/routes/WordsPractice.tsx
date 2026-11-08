import { Navigate } from "react-router-dom";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { courseFinished } from "../lib/flow";

const t = strings.words.practice;

/** Placeholder for the Practice status, where Continue leads. Practice itself is not built yet. */
export function WordsPractice() {
  const store = useStore();
  if (!courseFinished(store)) return <Navigate to="/words" replace />;

  return (
    <section className="words-screen">
      <h1>{t.title}</h1>
      <p className="words-lead">{t.placeholder}</p>
    </section>
  );
}
