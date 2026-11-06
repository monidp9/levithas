import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { About } from "./routes/About";
import { Cabinet } from "./routes/Cabinet";
import { ColdTest } from "./routes/ColdTest";
import { Manifesto } from "./routes/Manifesto";
import { Skills } from "./routes/Skills";
import { Welcome } from "./routes/Welcome";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Welcome />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/cabinet" element={<Cabinet />} />
          <Route path="/manifesto" element={<Manifesto />} />
        </Route>
        <Route path="/cold" element={<ColdTest />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
