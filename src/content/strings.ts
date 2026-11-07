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
    cabinet: "Cabinet",
    manifesto: "Manifest",
  },
  welcome: {
    sloganLead: "Stop Consuming,",
    sloganRest: "Start Skilling.",
    join: "Join",
  },
  skills: {
    title: "Choose your skill.",
    locked: "Locked",
    start: "Start",
    medalOverline: "MEDAL",
    flipBackLabel: (name: string) => `Hide details for ${name}`,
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
    overline: "MANIFEST",
    paragraphs: [
      "Levithas begins with a refusal: we will not confuse doom-scrolling with growth. Hours spent swiping through feeds do not leave the mind untouched. They drain it on nothing, and leave you tired and always hunting for the next quick stimulus.",
      "A Skill is not something you watch, save or buy. It is earned through repetition, friction and time.",
      "Learning a Skill is about staying curious. It builds confidence, gives you something to impress others with, and makes you a more interesting person.",
      "The Medal is only proof. What matters is what remains in your hands and mind.",
    ],
  },
  footer: {
    line: "SKILLS ARE EARNED",
    feedback: "Share feedback",
    feedbackLabel: "Share feedback (opens in a new tab)",
  },
  words: {
    exit: "Stop",
    exitLabel: "Stop and go back to Skills",
    steps: {
      baseline: "BASELINE",
    },
    clock: {
      overline: "TIME ON SKILL",
      label: "Time spent on Words Master",
    },
    memorize: {
      title: "Memorize these words",
      timeLeft: "TIME LEFT",
      seconds: (n: number) => `${n}s`,
      doneEarly: "Done early",
    },
    recall: {
      inputLabel: (n: string) => `Word ${n}`,
    },
    answers: {
      overline: "YOUR ANSWERS",
      correct: "Correct",
      wrong: "Wrong",
      empty: "No answer",
      missed: "YOU MISSED",
    },
    baseline: {
      introTitle: "First, a Baseline.",
      intro: (words: number, seconds: number) =>
        `You will see ${words} words for ${seconds} seconds. Then write down as many as you can remember. Do not use any technique yet.`,
      start: "Show the words",
      recallTitle: "Write down the words you remember.",
      recallHint: "Order does not matter. Leave a field empty if you cannot recall more.",
      submit: "Submit",
      resultTitle: (score: number, total: number) => `You remembered ${score} of ${total}.`,
      result: "Keep this number. You will compare it later.",
      startCourse: "Start the Course",
      retry: "Retry",
    },
  },
} as const;
