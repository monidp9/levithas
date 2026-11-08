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
    continue: "Continue",
    restart: "Restart",
    medalOverline: "MEDAL",
    flipBackLabel: (name: string) => `Hide details for ${name}`,
  },
  cabinet: {
    overline: "YOUR CABINET",
    title: "Medals earned.",
    emptySlot: "EMPTY SLOT",
    shareOverline: "YOUR PUBLIC CABINET",
    shareLine: "Let the work speak for itself.",
    share: "Share cabinet",
    shared: "Link copied",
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
      course: "COURSE",
      practice: "PRACTICE",
      exam: "EXAM",
    },
    phasesLabel: "Words Master phases",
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
    },
    practice: {
      title: "Practice.",
      placeholder: "This step is not ready yet.",
    },
    course: {
      position: (slide: number, total: number) => `${slide} / ${total}`,
      positionLabel: (slide: number, total: number) => `Slide ${slide} of ${total}`,
      next: "Next",
      finish: "Finish",
      slides: [
        {
          drawing: "mind",
          title: "Memorize Anything.",
          phrases: [
            "The notes for your next exam. Every capital. Every country in the world.",
            "With the Loci Technique, whatever is useful to you becomes a place you can walk through in your mind.",
            "Try it once. If you do not like it, drop it.",
          ],
        },
        {
          drawing: "palace",
          title: "Where It Comes From.",
          phrases: [
            "Loci is Latin for places. Today the technique is also called the Memory Palace.",
            "Tradition credits Simonides of Ceos, a Greek poet. After a hall collapsed, he named the dead by recalling where each guest sat.",
            "Roman orators used it to deliver long speeches without notes.",
          ],
        },
        {
          drawing: "story",
          title: "Why It Works.",
          phrases: [
            "Your mind is incredibly good at memorizing stories, far better than lists of things.",
            "A list gives it nothing to hold on to. A story has places, images and an order.",
            "The Loci Technique turns a list into a walk: a story you can follow.",
          ],
        },
        {
          drawing: "route",
          title: "Four Steps.",
          steps: [
            { title: "Choose a place.", text: "Somewhere you know well, with distinct rooms." },
            { title: "Plan a route.", text: "Number the rooms in walking order." },
            { title: "Create images.", text: "One personal image for each item." },
            { title: "Walk it.", text: "Place each image in a room, then walk the route in your mind." },
          ],
        },
      ],
    },
  },
} as const;
