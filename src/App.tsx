import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Cabinet } from "./routes/Cabinet";
import { Manifesto } from "./routes/Manifesto";
import { Skills } from "./routes/Skills";
import { Welcome } from "./routes/Welcome";
import { Words } from "./routes/Words";
import { WordsBaseline } from "./routes/WordsBaseline";
import { WordsLayout } from "./routes/WordsLayout";
import { scrollToTop } from "./lib/scroll";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    scrollToTop();
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route element={<Layout />}>
          <Route path="/skills" element={<Skills />} />
          <Route path="/cabinet" element={<Cabinet />} />
          <Route path="/manifesto" element={<Manifesto />} />
          <Route path="/words" element={<WordsLayout />}>
            <Route index element={<Words />} />
            <Route path="baseline" element={<WordsBaseline />} />
            {/* Until the Course and later steps exist, unknown Words Master steps fall back to the Baseline. */}
            <Route path="*" element={<Navigate to="/words/baseline" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
