import spellDancer from "../assets/medals/spell-dancer.svg";

export type MedalKind = "focus" | "craft" | "memory";
export type MedalPalette = "amber" | "verdigris" | "violet";

export type Skill = {
  id: "magic-trick" | "essential-knots" | "words-memorization";
  name: string;
  note: string;
  description: string;
  medalName: string;
  medalLine: string;
  /** A finished medal picture; without one the medal is drawn in CSS and SVG. */
  medalImage?: string;
  kind: MedalKind;
  palette: MedalPalette;
};

export const SKILLS: readonly Skill[] = [
  {
    id: "words-memorization",
    name: "Words Master",
    note: "Cast words from memory like a spell",
    description:
      "Learn a method to hold ten words in order and recall them forwards and backwards. Then apply it to more complex contexts.",
    medalName: "Spell Dancer",
    medalImage: spellDancer,
    medalLine: "Build a place in your mind where words can always be found.",
    kind: "memory",
    palette: "violet",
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
