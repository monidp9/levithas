<p align="center">
  <img src="design/levithas-logo-kit/mark.svg" alt="Levithas logo" width="96" height="96">
</p>

<h1 align="center">Levithas</h1>

<p align="center"><strong>Stop Consuming, Start Skilling.</strong></p>

Levithas is a quiet, local-first web app designed to turn deliberate practice into effortless mastery. No external scripts, no tracking, no accounts: your progress stays on your device. Built with ethical engineering principles: zero punitive streaks, zero attention traps. Just pure, uncompromised skill building.

Levithas is a web app for learning real skills instead of passively consuming content. You choose a skill, practise it until it stays with you, and earn a medal for it in your cabinet. The medal is only proof; what matters is what remains in your hands and mind.

Skills:

- **Magic Trick:** control attention, make wonder. Medal: Illusion Adept.
- **Essential Knots:** teach your hands to remember. Medal: Knot Weaver.
- **Words Master:** turn language into lasting memory. Medal: Spell Dancer.

Levithas runs in the browser, with no accounts and no tracking, and your progress stays on your device. Its only network traffic is a public count of Pact signatures: Welcome reads the number, and signing adds one. A small Cloudflare Worker (`worker/`) stores that number and nothing else. The requests carry no progress or personal data. As with any request, Cloudflare sees your IP address; the Worker uses it to limit repeated signing and does not store it.

## Run it

Requires Node 22 or newer.

```sh
npm install
npm run dev          # http://localhost:5173 (add -- --host to open it on your phone)
npm run build        # type-check and build to dist/
npm run test         # unit tests
npm run lint
```

Built with Vite, React and TypeScript.
