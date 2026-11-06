export const strings = {
  brand: {
    name: "Levithas",
    tagline: "Stop consuming, start skilling.",
  },
  common: {
    back: "Back",
    cancel: "Cancel",
  },
  home: {
    intro:
      "You can spend your time consuming, or you can spend it on something that stays. Start with one skill. It takes about thirty minutes.",
    begin: "Begin",
    continue: "Continue",
    proveAgain: "Prove it again",
    about: "About",
    medalSigned: (name: string, date: string) => `Signed by ${name} on ${date}.`,
    medalLastProven: (date: string) => `Last proven: ${date}`,
  },
  memorize: {
    title: "Memorize these words",
    timeLeft: "Time left",
    seconds: (n: number) => `${n}s`,
    doneEarly: "Done early",
  },
  recall: {
    inputLabel: (n: string) => `Word ${n}`,
  },
  cold: {
    introTitle: "First, a baseline.",
    intro: (words: number, seconds: number) =>
      `You will see ${words} words for ${seconds} seconds. Then write down as many as you can remember. Do not use any technique yet.`,
    start: "Show the words",
    recallTitle: "Write down the words you remember.",
    recallHint: "Order does not matter. Leave a field empty if you cannot recall more.",
    submit: "Submit",
    resultTitle: (score: number, total: number) => `You remembered ${score} of ${total}.`,
    result: "Keep this number. You will compare it later.",
    startCourse: "Start the course",
  },
  about: {
    title: "About",
    paragraphs: [
      "Levithas replaces passive consumption with learning real skills. Each skill is short, practical, and ends in something you can actually do.",
      "The medal is a word of honor, not a credential. The app checks that you passed. You declare that you can do it, and you answer for it.",
      "Everything stays on this device. There are no accounts, no tracking and no network requests.",
    ],
    reset: "Reset all data",
    resetConfirm:
      "This deletes your progress, attempts and medal on this device. It cannot be undone.",
    resetAction: "Delete everything",
    resetDone: "All data has been deleted.",
  },
} as const;
