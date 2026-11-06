import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { ButtonLink } from "../components/ButtonLink";
import { MemorizeStep } from "../components/MemorizeStep";
import { Screen } from "../components/Screen";
import { WordInputList } from "../components/WordInputList";
import { COLD_SECONDS, LIST_SIZE } from "../config";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { createAttempt, lastAttemptOfKind } from "../lib/attempts";
import { generateList, scoreCold } from "../lib/exam";
import { storage } from "../lib/storage";

const t = strings.cold;

// The in-progress list lives only in component state: a reload drops it and
// the user starts again from the intro, as the spec requires.
type Phase = { name: "intro" } | { name: "memorize"; words: string[] } | { name: "recall"; words: string[] };

export function ColdTest() {
  const store = useStore();
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const done = lastAttemptOfKind(store.attempts, "cold");

  if (store.progress.coldTestDone && done) {
    return (
      <Screen footer={<ButtonLink to="/course">{t.startCourse}</ButtonLink>}>
        <Link className="text-link back-link" to="/">
          {strings.common.back}
        </Link>
        <h1>{t.resultTitle(done.coldScore ?? 0, LIST_SIZE)}</h1>
        <p className="muted">{t.result}</p>
      </Screen>
    );
  }

  if (phase.name === "memorize") {
    const { words } = phase;
    return (
      <MemorizeStep words={words} seconds={COLD_SECONDS} onDone={() => setPhase({ name: "recall", words })} />
    );
  }

  if (phase.name === "recall") {
    const submit = (answers: string[]) => {
      const attempt = createAttempt({
        kind: "cold",
        words: phase.words,
        memorizeSeconds: COLD_SECONDS,
        forward: answers,
        coldScore: scoreCold(phase.words, answers),
      });
      storage.update((s) => ({
        ...s,
        attempts: [...s.attempts, attempt],
        progress: { ...s.progress, coldTestDone: true },
      }));
    };
    return (
      <Screen>
        <h1>{t.recallTitle}</h1>
        <p className="muted">{t.recallHint}</p>
        <WordInputList submitLabel={t.submit} onSubmit={submit} />
      </Screen>
    );
  }

  const start = () => {
    const list = generateList(store.usedWords);
    storage.update((s) => ({ ...s, usedWords: list.usedWords }));
    setPhase({ name: "memorize", words: list.words });
  };

  return (
    <Screen footer={<Button onClick={start}>{t.start}</Button>}>
      <Link className="text-link back-link" to="/">
        {strings.common.back}
      </Link>
      <h1>{t.introTitle}</h1>
      <p>{t.intro(LIST_SIZE, COLD_SECONDS)}</p>
    </Screen>
  );
}
