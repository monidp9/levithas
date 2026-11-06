import { strings } from "../content/strings";

const t = strings.manifesto;

export function Manifesto() {
  return (
    <main className="manifesto page-in">
      <section className="manifesto-single">
        <span className="overline">{t.overline}</span>
        <p>{t.body}</p>
      </section>
    </main>
  );
}
