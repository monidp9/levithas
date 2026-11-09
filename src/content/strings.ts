const COURSE_EXAMPLE_WORDS = ["pony", "tea", "star", "airplane"] as const;

export const strings = {
  brand: {
    name: "Levithas",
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
    sign: "Sign",
    join: "Join",
    pactSigned: (date: string) => `PACT SIGNED ON ${date.toUpperCase()}`,
    signatureCount: (formatted: string) => `${formatted} joined Levithas Club`,
    giveUp: "Give Up",
    cutLabel: "Cut the Pact",
    cutHint: "SLIDE TO CUT THE PACT",
    cutWarning: "If you cut this, you lose all your progress.",
    cutSheetTitle: "THE PACT",
  },
  pact: {
    overline: "THE PACT",
    titleLead: "Not an App.",
    titleRest: "A Way to Live.",
    lead: "From now on:",
    vows: [
      { lead: "I pledge to reduce consuming passively", rest: "and commit to deliberate practice." },
      { lead: "I build my character in real life,", rest: "not on a feed." },
      { lead: "I earn my skills through", rest: "repetition, friction and time." },
      { lead: "I stay curious.", rest: "I become interesting to myself." },
    ],
    storageNotice:
      "To keep Levithas as free as possible, there is no account and no copy elsewhere. Your progress is kept only in this browser, on this device. If you clear your browser data, change device or stay away too long, it is gone.",
    safariNotice: {
      ios: "On Safari, add Levithas to your Home Screen before you sign.",
      mac: "On Safari, add Levithas to your Dock before you sign.",
    },
    accept: "On My Honor",
    decline: "Not for Me",
  },
  skills: {
    title: "Choose your skill.",
    locked: "Locked",
    start: "Start",
    continue: "Continue",
    completed: "COMPLETED",
    medalOverline: "MEDAL",
    flipBackLabel: (name: string) => `Hide details for ${name}`,
  },
  cabinet: {
    overline: "YOUR CABINET",
    title: "Medals earned.",
    emptySlot: "EMPTY SLOT",
  },
  manifesto: {
    overline: "MANIFEST",
    paragraphs: [
      "Hours spent swiping through feeds do not leave the mind untouched. They drain it on nothing, and leave you tired and always hunting for the next quick stimulus.",
      "A skill is not something you watch, save or buy. It is earned through repetition, friction and time.",
      "Learning a skill is about staying curious. It builds confidence, gives you something to impress others with, and makes you a more interesting person.",
      "What matters is what remains in your hands and mind.",
      "It isn’t just an app, it is a lifestyle.",
    ],
  },
  footer: {
    copyright: (year: number) => `© ${year} LEVITHAS`,
    line: "SKILLS ARE EARNED",
    feedback: "Share feedback",
    feedbackLabel: "Share feedback (opens in a new tab)",
  },
  words: {
    exitLabel: "Home: go back to Skills",
    steps: {
      baseline: "BASELINE",
      course: "COURSE",
      practice: "PRACTICE",
      exam: "EXAM",
    },
    phasesLabel: "Words Master phases",
    clock: {
      front: "TIME",
      showLabel: "Show time on skill",
      hideLabel: (time: string) => `Time on skill: ${time}. Hide it`,
    },
    reversePause: {
      startsIn: "STARTS IN",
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
      result: "Keep this number.",
      startCourse: "Start the Course",
    },
    practice: {
      title: "Practice.",
      start: "Show the words",
      again: "Again",
      goToExam: "Go To Exam",
      next: "Next",
      submit: "Submit",
      modes: { forward: "In Order", reverse: "In Reverse" },
      resultTitle: (forward: number, reverse: number, total: number) =>
        `In order, ${forward} of ${total}. In reverse, ${reverse} of ${total}.`,
      columns: { forward: "ORDER", reverse: "REVERSE" },
      listOverline: "THE LIST",
      statistics: "Statistics",
      successRate: "Success Rate",
      percent: (percent: number | null) => (percent === null ? "-" : `${percent}%`),
      rounds: (n: number) => (n === 1 ? "1 round" : `${n} rounds`),
    },
    exam: {
      title: "The Exam.",
      disclaimer: (words: number) => [
        `It consists of ${words} words to remember, in order and in reverse.`,
        "You can take the Exam anytime you want. You can interrupt it, but that counts as a failed try.",
        "The Medal you earn depends on the try you pass it on.",
      ],
      tiers: {
        shiny: "First Try",
        silver: "Second Try",
        standard: "Later Tries",
      },
      take: "Take the Exam",
      next: "Next",
      submit: "Submit",
      notPassed: "Not passed. This counts as a failed try.",
      backToExam: "Back to the Exam",
      passed: "Exam passed.",
      toCabinet: "Go to Cabinet",
      leave: {
        title: "Leave the Exam?",
        text: "This counts as a failed try.",
        leave: "Leave",
      },
    },
    course: {
      position: (slide: number, total: number) => `${slide} / ${total}`,
      positionLabel: (slide: number, total: number) => `Slide ${slide} of ${total}`,
      next: "Next",
      finish: "Finish",
      tips: "Tips",
      exampleWords: COURSE_EXAMPLE_WORDS,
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
          drawing: "stairs",
          title: "Four Steps.",
          steps: [
            { title: "Choose your place.", text: "One room can be enough. Use more only when there is more to memorize." },
            { title: "Know it perfectly.", text: "Pick somewhere you can see clearly, down to its objects and furniture." },
            { title: "Create a story.", text: "Set it in that place and use every word, in order." },
            { title: "Walk it.", text: "Enter the place in your mind and replay the story." },
          ],
        },
        {
          drawing: "room",
          title: "Four Words, One Room.",
          phrases: [
            `Four words to remember, in order: ${COURSE_EXAMPLE_WORDS.map((word) => `*${word}*`).join(", ")}.`,
            "Your place: your own room. You know it perfectly.",
          ],
          story:
            "A *pony* is lying on your bed, drinking *tea*. It starts hallucinating and sees a *star* on your ceiling, so it takes an *airplane* to reach it.",
          closing: "To recall the words, walk into your room in your mind and replay the story.",
          tips: [
            "The stranger and more creative the story, the better it works.",
            "With a lot of words, use more of the objects you know in the place.",
            "You can walk into another place and follow a new story, or one linked to the last.",
            "Make links to things and places.",
          ],
        },
      ],
    },
  },
} as const;
