import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { strings } from "../content/strings";

const t = strings.words.exam.leave;

type Props = {
  /** Where the student asked to go; null keeps the popup closed. */
  to: string | null;
  onCancel: () => void;
};

/** The warning before leaving a try under way. Esc and Cancel stay; the try is already stored as failed if they leave. */
export function ExamLeave({ to, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (to) dialog.current?.showModal();
    else dialog.current?.close();
  }, [to]);

  return (
    <dialog ref={dialog} className="exam-leave" aria-labelledby="exam-leave-title" onClose={onCancel}>
      <h2 id="exam-leave-title">{t.title}</h2>
      <p>{t.text}</p>
      <div className="exam-leave-actions">
        <button
          type="button"
          className="button-ink"
          onClick={() => {
            if (to) navigate(to);
            // The bar stays mounted when the student moves to another step, so the popup must close itself.
            onCancel();
          }}
        >
          {t.leave}
        </button>
        <button type="button" className="text-button" onClick={onCancel}>
          {strings.common.cancel}
        </button>
      </div>
    </dialog>
  );
}
