export const strings = {
  brand: {
    name: "Levithas",
    wordmark: "LEVITHAS",
    tagline: "Stop consuming, start skilling.",
  },
  common: {
    back: "Back",
    cancel: "Cancel",
  },
  nav: {
    label: "Main navigation",
    home: "Levithas home",
    skills: "Skills",
    cabinet: "Cabinet",
    manifesto: "Manifesto",
  },
  welcome: {
    sloganLead: "stop consuming,",
    sloganRest: "start skilling.",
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
    body: "Levithas is a refusal to confuse consumption with growth. A skill is not something you watch, save or buy; it is something earned through repetition, friction and time. We practice until effort becomes instinct and the difficult begins to look light. The medal is only proof. What matters is what remains in your hands and mind.",
  },
  footer: {
    line: "SKILLS ARE EARNED",
  },
} as const;
