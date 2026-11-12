import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Cabinet } from "./routes/Cabinet";
import { Manifesto } from "./routes/Manifesto";
import { Pact } from "./routes/Pact";
import { Skills } from "./routes/Skills";
import { Thanks } from "./routes/Thanks";
import { Welcome } from "./routes/Welcome";
import { Whistles } from "./routes/Whistles";
import { WhistlesCourse } from "./routes/WhistlesCourse";
import { WhistlesExam } from "./routes/WhistlesExam";
import { WhistlesLayout } from "./routes/WhistlesLayout";
import { WhistlesPractice } from "./routes/WhistlesPractice";
import { Words } from "./routes/Words";
import { WordsBaseline } from "./routes/WordsBaseline";
import { WordsCourse } from "./routes/WordsCourse";
import { WordsExam } from "./routes/WordsExam";
import { WordsLayout } from "./routes/WordsLayout";
import { WordsPractice } from "./routes/WordsPractice";
import { scrollToTop } from "./lib/scroll";
import { keepStorage, storage } from "./lib/storage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    scrollToTop();
  }, [pathname]);
  return null;
}

export function App() {
  // Asked on every open: some browsers only agree once the site has been used for a while.
  useEffect(() => {
    if (storage.getStore().pact) void keepStorage();
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/pact" element={<Pact />} />
        <Route element={<Layout />}>
          <Route path="/skills" element={<Skills />} />
          <Route path="/cabinet" element={<Cabinet />} />
          <Route path="/manifesto" element={<Manifesto />} />
          <Route path="/thanks" element={<Thanks />} />
          <Route path="/words" element={<WordsLayout />}>
            <Route index element={<Words />} />
            <Route path="baseline" element={<WordsBaseline />} />
            <Route path="course" element={<WordsCourse />} />
            <Route path="practice" element={<WordsPractice />} />
            <Route path="exam" element={<WordsExam />} />
            {/* Unknown Words Master steps fall back to the Baseline, which sends a finished one on to the Course. */}
            <Route path="*" element={<Navigate to="/words/baseline" replace />} />
          </Route>
          <Route path="/whistles" element={<WhistlesLayout />}>
            <Route index element={<Whistles />} />
            <Route path="course" element={<WhistlesCourse />} />
            <Route path="practice" element={<WhistlesPractice />} />
            <Route path="exam" element={<WhistlesExam />} />
            <Route path="*" element={<Navigate to="/whistles/course" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
