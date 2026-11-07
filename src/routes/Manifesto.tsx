import { strings } from "../content/strings";

const t = strings.manifesto;

export function Manifesto() {
  return (
    <main className="manifesto page-in">
      <article className="manifesto-article">
        <span className="overline">{t.overline}</span>
        <div className="manifesto-column">
          <h1>
            {strings.welcome.sloganLead}
            <br />
            <span>{strings.welcome.sloganRest}</span>
          </h1>
          {t.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </article>
    </main>
  );
}
