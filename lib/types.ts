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

export type ExperienceLanguage = "en" | "am" | "ti";

export type ExperienceDesignId =
  | "design-1"
  | "design-2"
  | "design-3"
  | "design-4"
  | "design-5"
  | "design-6";

export type FeelingMessage = {
  id: string;
  emoji: string;
  label: string;
  message: string;
};

export type Photo = {
  id: string;
  path: string;
  url: string;
  caption: string;
  alt: string;
};

export type ExperienceContent = {
  version: 1;
  language: ExperienceLanguage;
  from: string;
  to: string;
  message: string;
  opening: string;
  reveal: string;
  closing: string;
  designId?: ExperienceDesignId;
  theme: "midnight" | "sunshine" | "rose" | "forest";
  photos: Photo[];
  feelingMessages?: FeelingMessage[];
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
  designId: "design-1",
  theme: "midnight",
  photos: [],
  feelingMessages: [
    {
      id: "heart",
      emoji: "💗",
      label: "Love",
      message: "You mean more to me than words can say.",
    },
    {
      id: "smile",
      emoji: "😊",
      label: "Joy",
      message: "You bring happiness into the little moments.",
    },
    {
      id: "star",
      emoji: "✨",
      label: "Admiration",
      message: "I admire the person you are and all that you do.",
    },
    {
      id: "hug",
      emoji: "🫶",
      label: "Gratitude",
      message: "I am grateful to have you in my life.",
    },
    {
      id: "sun",
      emoji: "🌻",
      label: "Hope",
      message: "I hope life gives you many beautiful reasons to smile.",
    },
    {
      id: "spark",
      emoji: "🥹",
      label: "From my heart",
      message: "This comes from a place that words can barely reach.",
    },
  ],
  effects: {
    floatingPhotos: true,
    confetti: true,
  },
};
