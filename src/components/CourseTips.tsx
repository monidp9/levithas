import { useRef } from "react";
import { strings } from "../content/strings";

const t = strings.words.course;

type Props = { tips: readonly string[] };

/** A button that opens optional tips in a popup. A click outside it, or Esc, closes it. */
export function CourseTips({ tips }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="text-button" onClick={() => dialog.current?.showModal()}>
        {t.tips}
      </button>
      {/* A click on the backdrop lands on the dialog itself; the content sits in its own box. */}
      <dialog
        ref={dialog}
        className="course-tips"
        aria-label={t.tips}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="practice-stats-body">
          <h2>{t.tips}</h2>
          <ol className="course-steps">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}
