import { Link } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { Screen } from "../components/Screen";
import { strings } from "../content/strings";
import { continueRoute, homeState } from "../lib/flow";
import { formatDate } from "../lib/format";
import { useStore } from "../hooks/useStore";

const t = strings.home;

export function Home() {
  const store = useStore();
  const state = homeState(store);
  const label = state === "new" ? t.begin : state === "medal" ? t.proveAgain : t.continue;

  return (
    <Screen
      className="home"
      footer={
        <>
          <ButtonLink to={continueRoute(store)}>{label}</ButtonLink>
          <Link className="text-link" to="/about">
            {t.about}
          </Link>
        </>
      }
    >
      <header className="home-head">
        <h1 className="wordmark">{strings.brand.name}</h1>
        <p className="tagline">{strings.brand.tagline}</p>
      </header>

      {store.medal ? (
        <section className="home-medal">
          <p>{t.medalSigned(store.medal.name, formatDate(store.medal.signedAt))}</p>
          <p className="muted mono">{t.medalLastProven(formatDate(store.medal.lastProvenAt))}</p>
        </section>
      ) : (
        <section className="home-copy">
          <p className="lead">{t.intro}</p>
        </section>
      )}
    </Screen>
  );
}
