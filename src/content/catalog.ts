export type MedalKind = "focus" | "craft" | "memory";
export type MedalPalette = "amber" | "verdigris" | "violet";

export type Skill = {
  id: "magic-trick" | "essential-knots" | "words-memorization";
  name: string;
  note: string;
  medalName: string;
  medalLine: string;
  kind: MedalKind;
  palette: MedalPalette;
};

export const SKILLS: readonly Skill[] = [
  {
    id: "magic-trick",
    name: "Magic Trick",
    note: "Control attention. Make wonder.",
    medalName: "Illusion Adept",
    medalLine: "Misdirection mastered. The impossible now rests in your hands.",
    kind: "focus",
    palette: "amber",
  },
  {
    id: "essential-knots",
    name: "Essential Knots",
    note: "Teach your hands to remember",
    medalName: "Knot Weaver",
    medalLine: "Your hands remember the tension, the turn and the release.",
    kind: "craft",
    palette: "verdigris",
  },
  {
    id: "words-memorization",
    name: "Words Master",
    note: "Turn language into lasting memory",
    medalName: "Spell Dancer",
    medalLine: "Build a place in your mind where words can always be found.",
    kind: "memory",
    palette: "violet",
  },
];
