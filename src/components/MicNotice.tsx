import { strings } from "../content/strings";
import type { MicStatus } from "../hooks/useMicMeter";

const t = strings.whistles.mic;

const MESSAGES: Partial<Record<MicStatus, string>> = {
  asking: t.asking,
  denied: t.denied,
  insecure: t.insecure,
  nomic: t.nomic,
  busy: t.busy,
  unsupported: t.unsupported,
};

/** What the microphone is doing when it is not simply listening, and that nothing is recorded. */
export function MicNotice({ status }: { status: MicStatus }) {
  const message = MESSAGES[status];
  return (
    <>
      <p className="words-lead whistle-mic" role="status">
        {message ?? ""}
      </p>
      <p className="whistle-note">{t.privacy}</p>
    </>
  );
}
