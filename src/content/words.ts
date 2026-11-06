export type Category =
  | "animal"
  | "fruit"
  | "vegetable"
  | "food"
  | "tool"
  | "clothing"
  | "vehicle"
  | "instrument"
  | "nature"
  | "household"
  | "object"
  | "fantasy"
  | "building";

export type PoolWord = { word: string; category: Category };

const byCategory: Record<Category, string[]> = {
  animal: [
    "butterfly", "dolphin", "eagle", "elephant", "fish", "frog", "giraffe", "horse", "lion",
    "monkey", "owl", "parrot", "rabbit", "shark", "snail", "spider", "tiger", "turtle",
    "whale", "wolf", "zebra",
  ],
  fruit: ["apple", "banana", "lemon", "pear"],
  vegetable: ["carrot", "mushroom", "onion", "pumpkin"],
  food: ["cheese", "egg", "pizza"],
  tool: ["axe", "broom", "bucket", "hammer", "ladder", "magnet", "needle", "rope", "scissors", "paint"],
  clothing: ["button", "glove", "hat", "helmet", "jacket", "shoe"],
  vehicle: ["bicycle", "plane", "rocket", "tractor", "train"],
  instrument: ["bell", "drum", "flute", "guitar", "piano", "trumpet", "violin"],
  nature: ["cactus", "cloud", "feather", "fire", "ice", "island", "moon", "nest", "rainbow", "tree", "volcano"],
  household: [
    "basket", "bottle", "candle", "chair", "clock", "cup", "door", "fork", "key", "lamp",
    "mirror", "pillow", "spoon", "stairs", "table", "towel", "window",
  ],
  object: [
    "anchor", "balloon", "book", "camera", "coin", "compass", "crown", "diamond", "envelope",
    "flag", "kite", "map", "ring", "saddle", "sword", "tooth", "umbrella", "wallet", "wheel",
  ],
  fantasy: ["dragon", "ghost", "pirate", "robot", "snowman", "witch"],
  building: ["bridge", "castle", "fence", "house", "tent"],
};

export const WORD_POOL: readonly PoolWord[] = (Object.keys(byCategory) as Category[]).flatMap(
  (category) => byCategory[category].map((word) => ({ word, category })),
);
