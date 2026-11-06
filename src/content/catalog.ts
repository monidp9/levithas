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
    name: "Magic trick",
    note: "Control attention. Make wonder.",
    medalName: "Magic Trick",
    medalLine: "Misdirection mastered. The impossible now rests in your hands.",
    kind: "focus",
    palette: "amber",
  },
  {
    id: "essential-knots",
    name: "Essential knots",
    note: "Teach your hands to remember",
    medalName: "Essential Knots",
    medalLine: "Your hands remember the tension, the turn and the release.",
    kind: "craft",
    palette: "verdigris",
  },
  {
    id: "words-memorization",
    name: "Words memorization",
    note: "Turn language into lasting memory",
    medalName: "Words Memorization",
    medalLine: "Build a place in your mind where words can always be found.",
    kind: "memory",
    palette: "violet",
  },
];

/** Where each skill's flow starts. Only words memorization has one so far. */
export const SKILL_ROUTES: Partial<Record<Skill["id"], string>> = {
  "words-memorization": "/cold",
};
