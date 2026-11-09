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
  | "building"
  | "body"
  | "person"
  | "feeling"
  | "idea"
  | "quality";

export type PoolWord = { word: string; category: Category };

const byCategory: Partial<Record<Category, string[]>> = {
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

/**
 * Concrete and abstract nouns selected from the word list of the third-party package random-words
 * (Copyright (c) 2022 Apostrophe Technologies, Inc., MIT license). The package is a dev
 * dependency, used only by a test that checks these words; nothing from it ships to the browser.
 */
export const LIBRARY_WORDS: Partial<Record<Category, string[]>> = {
  animal: [
    "bat", "bear", "bee", "buffalo", "cat", "chicken", "cow", "deer", "dog", "donkey", "duck",
    "fox", "goose", "mouse", "pig", "salmon", "sheep", "snake",
  ],
  fruit: ["orange"],
  vegetable: ["bean", "corn"],
  food: ["bread", "butter", "cake", "coffee", "milk", "pie", "rice", "salt", "sugar"],
  tool: ["brush", "chain", "knife", "pen", "pencil", "pipe", "ruler", "tape", "wire"],
  clothing: ["belt", "cap", "coat", "dress", "shirt", "suit", "tie", "zipper"],
  vehicle: ["boat", "bus", "car", "jet", "ship", "tank", "truck", "wagon"],
  instrument: ["horn", "whistle"],
  nature: [
    "bush", "cave", "desert", "flame", "flower", "forest", "grass", "hill", "jungle", "lake",
    "leaf", "mountain", "mud", "ocean", "river", "rock", "sand", "seed", "snow", "stone",
    "storm", "sun", "wave",
  ],
  household: [
    "bag", "blanket", "bowl", "box", "desk", "dish", "fireplace", "jar", "pan", "plate", "pot",
    "shelf", "sink", "soap", "stove", "telephone",
  ],
  object: [
    "arrow", "ball", "baseball", "brick", "cage", "card", "doll", "dollar", "football", "gift",
    "globe", "gold", "newspaper", "package", "paper", "radio", "silver", "stick", "string", "toy",
    "trunk", "tube",
  ],
  fantasy: ["giant"],
  building: [
    "bank", "barn", "cabin", "church", "factory", "fort", "garage", "hospital", "library",
    "palace", "school", "tower", "zoo",
  ],
  body: [
    "bone", "brain", "ear", "eye", "finger", "foot", "hand", "heart", "leg", "mouth", "neck",
    "nose", "thumb", "tongue",
  ],
  person: [
    "baby", "captain", "cowboy", "doctor", "farmer", "judge", "pilot", "queen", "scientist",
    "soldier", "teacher",
  ],
  feeling: ["courage", "fear", "hope", "joy", "love", "mood", "pleasure", "pride", "surprise", "wonder"],
  idea: [
    "freedom", "future", "history", "honor", "idea", "knowledge", "language", "law", "life", "magic",
    "memory", "music", "nature", "opinion", "peace", "power", "reason", "respect", "science", "secret",
    "spirit", "time", "truth",
  ],
  quality: [
    "ability", "action", "adventure", "advice", "attention", "balance", "beauty", "chance", "change",
    "choice", "danger", "dream", "duty", "effort", "energy", "habit", "health", "luck", "mistake",
    "progress", "safety", "silence", "skill", "speed", "strength", "success", "trouble", "victory",
    "wealth", "youth",
  ],
};

const toPool = (words: Partial<Record<Category, string[]>>): PoolWord[] =>
  (Object.keys(words) as Category[]).flatMap((category) =>
    (words[category] ?? []).map((word) => ({ word, category })),
  );

export const WORD_POOL: readonly PoolWord[] = [...toPool(byCategory), ...toPool(LIBRARY_WORDS)];
