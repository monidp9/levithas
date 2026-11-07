export const strings = {
  brand: {
    name: "Levithas",
    wordmark: "LEVITHAS",
    tagline: "Stop Consuming, Start Skilling.",
  },
  common: {
    back: "Back",
    cancel: "Cancel",
  },
  nav: {
    label: "Main navigation",
    home: "Levithas home",
    skills: "Skills",
    cabinet: "Medals",
    manifesto: "Manifesto",
  },
  welcome: {
    sloganLead: "Stop Consuming,",
    sloganRest: "Start Skilling.",
    join: "Join",
  },
  skills: {
    title: "Choose your skill.",
  },
  cabinet: {
    overline: (earned: number, total: number) => `YOUR CABINET · ${earned} OF ${total}`,
    title: "Medals earned.",
    notEarned: "Not earned yet",
    shareOverline: "YOUR PUBLIC CABINET",
    shareLine: "Let the work speak for itself.",
    share: "Share cabinet",
    shared: "Link copied",
    close: "Close",
    closeLabel: "Close medal details",
    earnedOverline: "SKILL MEDAL",
    unearnedOverline: "STILL OUT THERE",
    earnedOn: (date: string) => `Earned ${date}`,
    keepPracticing: "Keep practicing. You will know when it is time.",
  },
  manifesto: {
    overline: "MANIFESTO",
    paragraphs: [
      "Levithas begins with a refusal: we will not confuse doom-scrolling with growth. Hours spent swiping through feeds do not leave the mind untouched. They drain it on nothing, and leave you tired and always hunting for the next quick stimulus.",
      "A Skill is not something you watch, save or buy. It is earned through repetition, friction and time.",
      "Learning a Skill is about staying curious. It builds confidence, gives you something to impress others with, and makes you a more interesting person.",
      "The Medal is only proof. What matters is what remains in your hands and mind.",
    ],
  },
  footer: {
    line: "SKILLS ARE EARNED",
  },
} as const;
