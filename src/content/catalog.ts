export type MedalKind = "focus" | "craft" | "memory";
export type MedalPalette = "amber" | "verdigris" | "violet";

export type Skill = {
  id: "magic-trick" | "essential-knots" | "words-memorization" | "cheerful-whistles";
  name: string;
  note: string;
  description: string;
  medalName: string;
  medalLine: string;
  /** The drawn medal's motif and colors; absent while the skill's Medal is not designed yet. */
  kind?: MedalKind;
  palette?: MedalPalette;
};

export const SKILLS: readonly Skill[] = [
  {
    id: "words-memorization",
    name: "Words Master",
    note: "Cast words from memory like a spell",
    description:
      "Learn a method to hold ten words in order and recall them forwards and backwards. Then apply it to more complex contexts.",
    medalName: "Spell Dancer",
    medalLine: "Build a place in your mind where words can always be found.",
    kind: "memory",
    palette: "violet",
  },
  {
    id: "cheerful-whistles",
    name: "Cheerful Whistles",
    note: "Call a tune out of thin air",
    description:
      "Learn to shape your lips, tongue and breath until a clear note appears. Then hold it, loud enough to carry.",
    medalName: "Song Caller",
    medalLine: "A clear note, called up whenever you want it.",
  },
  {
    id: "magic-trick",
    name: "Magic Trick",
    note: "Control attention. Make wonder.",
    description:
      "Learn one close-up trick from first move to clean finish. Rehearse the handling until the misdirection feels natural.",
    medalName: "Illusion Adept",
    medalLine: "Misdirection mastered. The impossible now rests in your hands.",
    kind: "focus",
    palette: "amber",
  },
  {
    id: "essential-knots",
    name: "Essential Knots",
    note: "Teach your hands to remember",
    description:
      "Learn the few knots that solve most real problems. Tie them until your hands find each one without thinking.",
    medalName: "Knot Weaver",
    medalLine: "Your hands remember the tension, the turn and the release.",
    kind: "craft",
    palette: "verdigris",
  },
];
