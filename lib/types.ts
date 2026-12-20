export const OCCASIONS = [
  "birthday",
  "love",
  "friendship",
  "apology",
  "congratulations",
  "graduation",
  "appreciation",
  "proposal",
  "memory",
  "other",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export type Photo = {
  id: string;
  path: string;
  url: string;
  caption: string;
  alt: string;
};

export type ExperienceContent = {
  version: 1;
  language: "en" | "am";
  from: string;
  to: string;
  message: string;
  opening: string;
  reveal: string;
  closing: string;
  theme: "midnight" | "sunshine" | "rose" | "forest";
  photos: Photo[];
  effects: {
    floatingPhotos: boolean;
    confetti: boolean;
    musicUrl?: string;
  };
};

export const DEFAULT_CONTENT: ExperienceContent = {
  version: 1,
  language: "en",
  from: "Someone who cares",
  to: "Someone special",
  message:
    "Some moments deserve more than an ordinary message. I made this little space to remind you how much you mean.",
  opening: "A little something, just for you",
  reveal: "There is one more thing I wanted you to know…",
  closing: "Made with love, on Yelebe.",
  theme: "midnight",
  photos: [],
  effects: {
    floatingPhotos: true,
    confetti: true,
  },
};
