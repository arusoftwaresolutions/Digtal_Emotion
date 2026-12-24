"use client";

import type { ExperienceDesignId, Occasion } from "@/lib/types";
import { Check, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";

type Props = {
  occasion: Occasion;
  value: ExperienceDesignId;
  onChange: (design: ExperienceDesignId) => void;
};

type Design = {
  id: ExperienceDesignId;
  name: string;
  description: string;
  eyebrow: string;
  title: string;
  detail: string;
};

const occasionDetails: Record<
  Occasion,
  {
    label: string;
    symbol: string;
    accent: string;
    intro: string;
    designs: Design[];
  }
> = {
  love: {
    label: "A love story",
    symbol: "♡",
    accent: "#d9789a",
    intro:
      "A private world for feelings that deserve more than an ordinary message.",
    designs: [
      {
        id: "design-1",
        name: "The Love Letter",
        description: "A personal letter unfolds into your story.",
        eyebrow: "DEAR YOU",
        title: "Every word begins with you",
        detail: "A handwritten-style opening",
      },
      {
        id: "design-2",
        name: "The Film Scene",
        description: "A cinematic entrance with a dramatic reveal.",
        eyebrow: "ONE MOMENT · ONE PERSON",
        title: "You are my favourite scene",
        detail: "A full-screen story opening",
      },
      {
        id: "design-3",
        name: "The Memory Gallery",
        description: "A visual journey built around moments together.",
        eyebrow: "OUR LITTLE UNIVERSE",
        title: "Pieces of us",
        detail: "A layered photo-led journey",
      },
      {
        id: "design-4",
        name: "The Quiet Promise",
        description: "Minimal, intimate and beautifully understated.",
        eyebrow: "A PROMISE",
        title: "Still choosing you",
        detail: "A quiet, elegant reveal",
      },
    ],
  },

  birthday: {
    label: "A birthday celebration",
    symbol: "✦",
    accent: "#d99a42",
    intro:
      "A celebration that builds from the first surprise to the final wish.",
    designs: [
      {
        id: "design-1",
        name: "The Birthday Letter",
        description: "A warm birthday note opens the celebration.",
        eyebrow: "TODAY IS YOURS",
        title: "A day made brighter by you",
        detail: "A celebratory letter opening",
      },
      {
        id: "design-2",
        name: "The Big Reveal",
        description: "A bold, full-screen birthday moment.",
        eyebrow: "READY?",
        title: "Your celebration starts now",
        detail: "A dramatic surprise entrance",
      },
      {
        id: "design-3",
        name: "The Party Scrapbook",
        description: "A playful collage of wishes and memories.",
        eyebrow: "GOOD TIMES",
        title: "A year of being wonderful",
        detail: "A collage-led celebration",
      },
      {
        id: "design-4",
        name: "The Golden Wish",
        description: "An elegant milestone-style birthday experience.",
        eyebrow: "A SPECIAL WISH",
        title: "May this year be extraordinary",
        detail: "A refined birthday tribute",
      },
    ],
  },

  friendship: {
    label: "A friendship story",
    symbol: "✿",
    accent: "#6d9b83",
    intro:
      "A playful, personal story about the people and moments that matter.",
    designs: [
      {
        id: "design-1",
        name: "The Friend Note",
        description: "A sincere note that feels personal and familiar.",
        eyebrow: "TO MY PERSON",
        title: "Life is better with you",
        detail: "A personal note opening",
      },
      {
        id: "design-2",
        name: "The Adventure Reel",
        description: "A lively sequence of shared adventures.",
        eyebrow: "THE GOOD OLD DAYS",
        title: "Our story is never boring",
        detail: "A motion-led memory sequence",
      },
      {
        id: "design-3",
        name: "The Memory Wall",
        description: "A scrapbook of inside jokes and moments.",
        eyebrow: "BEST MOMENTS",
        title: "A collection of us",
        detail: "A playful collage structure",
      },
      {
        id: "design-4",
        name: "The Forever Friend",
        description: "A clean tribute to a lasting friendship.",
        eyebrow: "ALWAYS IN MY CORNER",
        title: "Some people just stay",
        detail: "A simple heartfelt tribute",
      },
    ],
  },

  apology: {
    label: "A sincere apology",
    symbol: "✉",
    accent: "#8b9b9b",
    intro:
      "A thoughtful experience that gives honesty, accountability and care room to breathe.",
    designs: [
      {
        id: "design-1",
        name: "The Honest Letter",
        description: "A calm letter with space for sincere words.",
        eyebrow: "I OWE YOU THESE WORDS",
        title: "I want to say this properly",
        detail: "A letter-first structure",
      },
      {
        id: "design-2",
        name: "The Quiet Moment",
        description: "A gentle cinematic pause before the message.",
        eyebrow: "NO EXCUSES · JUST HONESTY",
        title: "Please hear me out",
        detail: "A slow, focused opening",
      },
      {
        id: "design-3",
        name: "The Steps Forward",
        description: "A structured journey from reflection to action.",
        eyebrow: "WHAT I UNDERSTAND",
        title: "I want to make things right",
        detail: "A step-by-step story",
      },
      {
        id: "design-4",
        name: "The Gentle Note",
        description: "Minimal design that keeps attention on the words.",
        eyebrow: "WITH SINCERITY",
        title: "I am truly sorry",
        detail: "A quiet, uncluttered letter",
      },
    ],
  },

  congratulations: {
    label: "An achievement celebration",
    symbol: "✧",
    accent: "#c28d48",
    intro:
      "A proud, uplifting experience that puts their achievement in the spotlight.",
    designs: [
      {
        id: "design-1",
        name: "The Tribute",
        description: "A personal message celebrating their success.",
        eyebrow: "YOU DID IT",
        title: "This moment belongs to you",
        detail: "A tribute-led story",
      },
      {
        id: "design-2",
        name: "The Spotlight",
        description: "A bold stage-like reveal for a big win.",
        eyebrow: "TAKE YOUR MOMENT",
        title: "Look how far you have come",
        detail: "A dramatic achievement reveal",
      },
      {
        id: "design-3",
        name: "The Victory Timeline",
        description: "A visual path through effort and milestones.",
        eyebrow: "THE JOURNEY",
        title: "Every step led here",
        detail: "A milestone-based layout",
      },
      {
        id: "design-4",
        name: "The Distinction",
        description: "A polished editorial award-style presentation.",
        eyebrow: "WITH ADMIRATION",
        title: "Excellence looks good on you",
        detail: "A refined recognition page",
      },
    ],
  },

  graduation: {
    label: "A graduation journey",
    symbol: "✦",
    accent: "#8293c2",
    intro:
      "A milestone story that honours the journey and looks toward what comes next.",
    designs: [
      {
        id: "design-1",
        name: "The Graduation Letter",
        description: "A proud letter for a new chapter.",
        eyebrow: "THE NEXT CHAPTER",
        title: "You made it",
        detail: "A letter-led milestone",
      },
      {
        id: "design-2",
        name: "The Ceremony",
        description: "A cinematic commencement-style entrance.",
        eyebrow: "CLASS OF YOUR MOMENT",
        title: "The world is waiting",
        detail: "A grand stage reveal",
      },
      {
        id: "design-3",
        name: "The Journey Map",
        description: "A visual timeline of hard work and growth.",
        eyebrow: "LOOK HOW FAR",
        title: "Every chapter brought you here",
        detail: "A journey and milestone layout",
      },
      {
        id: "design-4",
        name: "The Next Horizon",
        description: "A clean, forward-looking editorial design.",
        eyebrow: "TO WHAT COMES NEXT",
        title: "Your story is just beginning",
        detail: "A horizon-inspired finale",
      },
    ],
  },

  appreciation: {
    label: "A gratitude experience",
    symbol: "❀",
    accent: "#b18b62",
    intro:
      "A thoughtful expression of gratitude, built around the little things that mean a lot.",
    designs: [
      {
        id: "design-1",
        name: "The Thank-you Letter",
        description: "A warm letter that says what matters.",
        eyebrow: "I APPRECIATE YOU",
        title: "You make a difference",
        detail: "A heartfelt letter",
      },
      {
        id: "design-2",
        name: "The Warm Glow",
        description: "A cinematic, gentle expression of gratitude.",
        eyebrow: "A MOMENT FOR YOU",
        title: "This is my way of saying thanks",
        detail: "A soft cinematic opening",
      },
      {
        id: "design-3",
        name: "The Little Things",
        description: "A collection of reasons and memories.",
        eyebrow: "BECAUSE OF YOU",
        title: "All the things I remember",
        detail: "A reasons-and-memories layout",
      },
      {
        id: "design-4",
        name: "The Keepsake",
        description: "A refined keepsake with a lasting message.",
        eyebrow: "WITH GRATITUDE",
        title: "Your kindness stays with me",
        detail: "A minimal keepsake structure",
      },
    ],
  },

  proposal: {
    label: "A proposal moment",
    symbol: "◇",
    accent: "#b68d72",
    intro:
      "A carefully paced moment that builds toward one unforgettable question.",
    designs: [
      {
        id: "design-1",
        name: "The Proposal Letter",
        description: "A personal story that leads to the question.",
        eyebrow: "TO MY FUTURE",
        title: "There is something I want to ask",
        detail: "A letter-to-question flow",
      },
      {
        id: "design-2",
        name: "The Big Question",
        description: "A cinematic build-up to the final reveal.",
        eyebrow: "ONE QUESTION",
        title: "A moment worth waiting for",
        detail: "A dramatic reveal sequence",
      },
      {
        id: "design-3",
        name: "Our Chapters",
        description: "A visual journey through your relationship.",
        eyebrow: "OUR STORY SO FAR",
        title: "Every chapter led to you",
        detail: "A memory-led proposal",
      },
      {
        id: "design-4",
        name: "The Ring Moment",
        description: "An elegant, focused presentation of the question.",
        eyebrow: "FOREVER STARTS HERE",
        title: "Will you build a life with me?",
        detail: "A refined question reveal",
      },
    ],
  },

  memory: {
    label: "A memory collection",
    symbol: "▧",
    accent: "#9b896d",
    intro: "A reflective journey through moments worth keeping close.",
    designs: [
      {
        id: "design-1",
        name: "The Memory Letter",
        description: "A letter that introduces a meaningful memory.",
        eyebrow: "REMEMBER THIS",
        title: "Some moments never leave",
        detail: "A reflective letter opening",
      },
      {
        id: "design-2",
        name: "The Time Capsule",
        description: "A cinematic trip back into a moment in time.",
        eyebrow: "BACK TO THAT DAY",
        title: "If we could visit it again",
        detail: "A time-capsule opening",
      },
      {
        id: "design-3",
        name: "The Memory Archive",
        description: "A layered archive of photos and stories.",
        eyebrow: "FRAGMENTS WE KEEP",
        title: "A life in little moments",
        detail: "An archive and collage layout",
      },
      {
        id: "design-4",
        name: "The Lasting Page",
        description: "A quiet editorial keepsake for a special story.",
        eyebrow: "KEPT CLOSE",
        title: "A page I will return to",
        detail: "A minimalist keepsake",
      },
    ],
  },

  other: {
    label: "A personal surprise",
    symbol: "✳",
    accent: "#8d83a8",
    intro:
      "A flexible personal experience shaped around the meaning behind your idea.",
    designs: [
      {
        id: "design-1",
        name: "The Personal Note",
        description: "A direct and heartfelt message-led experience.",
        eyebrow: "MADE FOR YOU",
        title: "There is something to share",
        detail: "A personal letter structure",
      },
      {
        id: "design-2",
        name: "The Unexpected",
        description: "A cinematic surprise with a strong opening.",
        eyebrow: "SOMETHING DIFFERENT",
        title: "You did not see this coming",
        detail: "A surprise-first structure",
      },
      {
        id: "design-3",
        name: "The Storyboard",
        description: "A visual sequence built from your own idea.",
        eyebrow: "A STORY IN MOMENTS",
        title: "Let me show you",
        detail: "A visual story sequence",
      },
      {
        id: "design-4",
        name: "The Signature",
        description: "A restrained, elegant presentation of your message.",
        eyebrow: "JUST BECAUSE",
        title: "A little something meaningful",
        detail: "A clean editorial layout",
      },
    ],
  },
};

const designNumbers = ["01", "02", "03", "04", "05", "06"] as const;

export default function ExperienceSelector({
  occasion,
  value,
  onChange,
}: Props) {
  const details = occasionDetails[occasion] ?? occasionDetails.other;

  const livingDesigns: Record<Occasion, Omit<Design, "id">> = {
    birthday: {
      name: "The Birthday Filmstrip",
      description:
        "A bright celebration reel with rotating snapshots, confetti details and tappable birthday memories.",
      eyebrow: "A YEAR OF YOU",
      title: "Every frame deserves a celebration",
      detail: "A festive photo-film experience",
    },
    love: {
      name: "The Intimate Photo Story",
      description:
        "A quiet romantic sequence: intimate portraits, soft transitions and personal captions revealed one by one.",
      eyebrow: "ONLY US",
      title: "The moments I keep closest",
      detail: "An intimate cinematic photo story",
    },
    friendship: {
      name: "The Friendship Scrapbook",
      description:
        "Playful snapshot clusters, doodle-like accents and funny or nostalgic captions for every shared adventure.",
      eyebrow: "PARTNERS IN EVERYTHING",
      title: "Our kind of wonderful chaos",
      detail: "A playful scrapbook in motion",
    },
    apology: {
      name: "The Moments I Value",
      description:
        "A restrained reflection gallery with calm pacing and thoughtful captions—focused on accountability, care and moving forward.",
      eyebrow: "A MOMENT TO REFLECT",
      title: "I remember what matters",
      detail: "A gentle, reflective photo journey",
    },
    congratulations: {
      name: "The Victory Highlights",
      description:
        "A bold achievement reel with spotlight framing and milestone captions that celebrate the journey.",
      eyebrow: "LOOK WHAT YOU DID",
      title: "A collection of hard-won moments",
      detail: "A triumphant highlight reel",
    },
    graduation: {
      name: "The Chapters of Your Journey",
      description:
        "A chapter-by-chapter timeline of effort, milestones and the memories behind this achievement.",
      eyebrow: "CHAPTER COMPLETE",
      title: "Every step brought you here",
      detail: "A milestone timeline in photographs",
    },
    appreciation: {
      name: "The Little Things Gallery",
      description:
        "A warm, delicate collection of everyday moments, each paired with a specific reason you are appreciated.",
      eyebrow: "THE LITTLE THINGS",
      title: "I notice more than you know",
      detail: "A gratitude-led photo gallery",
    },
    proposal: {
      name: "The Road to This Question",
      description:
        "A cinematic sequence that builds from shared memories toward one meaningful final reveal.",
      eyebrow: "EVERYTHING LED HERE",
      title: "There is one thing I want to ask",
      detail: "A romantic build-up and final reveal",
    },
    memory: {
      name: "The Time Capsule",
      description:
        "A nostalgic archive with dated-feeling photo frames and captions that bring treasured moments back to life.",
      eyebrow: "KEPT IN TIME",
      title: "Some moments never leave us",
      detail: "A nostalgic memory archive",
    },
    other: {
      name: "The Personal Photo Journey",
      description:
        "A flexible visual story with moving photographs and captions chosen to fit your message.",
      eyebrow: "MADE FOR THIS MOMENT",
      title: "A story told in your moments",
      detail: "A personal animated photo journey",
    },
  };
  const feelingDesigns: Record<Occasion, Omit<Design, "id">> = {
    birthday: {
      name: "Wishes in the Sky",
      description:
        "Tap animated balloons, stars and birthday symbols to uncover individual wishes and surprises.",
      eyebrow: "MAKE A WISH",
      title: "A sky full of wishes for you",
      detail: "A playful birthday wish reveal",
    },
    love: {
      name: "A Thousand Ways I Love You",
      description:
        "Discover intimate love notes hidden in soft glowing symbols, each revealing a personal reason you are loved.",
      eyebrow: "MY REASONS, MY HEART",
      title: "Little things I adore about you",
      detail: "A private love-note constellation",
    },
    friendship: {
      name: "Our Inside-Joke Universe",
      description:
        "Tap playful icons for friendship memories, funny truths, shared adventures and heartfelt appreciation.",
      eyebrow: "YOU JUST GET ME",
      title: "A universe of our kind of feelings",
      detail: "A playful friendship discovery game",
    },
    apology: {
      name: "Words I Need You to Hear",
      description:
        "Reveal calm, deliberate notes about understanding, responsibility, regret and the steps toward making things right.",
      eyebrow: "NO EXCUSES, JUST HONESTY",
      title: "The things I should have said",
      detail: "A sincere step-by-step message reveal",
    },
    congratulations: {
      name: "The Hall of Your Wins",
      description:
        "Tap medals, stars and milestone markers to reveal praise for the effort behind every achievement.",
      eyebrow: "EVERY WIN HAS A STORY",
      title: "Reasons to be proud of you",
      detail: "An achievement and praise reveal",
    },
    graduation: {
      name: "Your Next Horizon",
      description:
        "Discover milestone markers, lessons learned and hopeful messages for the new chapter ahead.",
      eyebrow: "THE FUTURE IS OPEN",
      title: "The next chapter is yours",
      detail: "An interactive future-focused journey",
    },
    appreciation: {
      name: "Reasons I Am Grateful",
      description:
        "Tap delicate petals and warm symbols to uncover specific thank-yous and little things that matter.",
      eyebrow: "A THOUSAND THANK-YOUS",
      title: "So many reasons, one grateful heart",
      detail: "A gratitude garden of messages",
    },
    proposal: {
      name: "Everything Leads to You",
      description:
        "Reveal romantic clues and promises one by one, building toward the question at the heart of the experience.",
      eyebrow: "ONE QUESTION",
      title: "Every feeling leads to this",
      detail: "A progressive proposal reveal",
    },
    memory: {
      name: "Echoes That Remain",
      description:
        "Tap memory symbols to uncover words, feelings and stories that time has not taken away.",
      eyebrow: "STILL WITH ME",
      title: "Some feelings stay forever",
      detail: "A nostalgic emotional archive",
    },
    other: {
      name: "A World of Your Own",
      description:
        "A set of animated symbols, each holding a personal message selected for this occasion.",
      eyebrow: "CHOOSE A FEELING",
      title: "Discover what I want to tell you",
      detail: "A customizable message constellation",
    },
  };
  const designs: Design[] = [
    ...details.designs,
    { id: "design-5", ...livingDesigns[occasion] },
    { id: "design-6", ...feelingDesigns[occasion] },
  ];

  return (
    <section
      className="experience-design-picker"
      aria-label={`${details.label} designs`}
    >
      <div className="design-picker-heading">
        <div>
          <span className="design-picker-kicker">
            CHOOSE THE EXPERIENCE STYLE
          </span>
          <h3>{details.label}</h3>
          <p>{details.intro}</p>
        </div>
        <span className="design-count">06 DESIGNS</span>
      </div>

      <div className="experience-design-grid">
        {designs.map((design, index) => {
          const selected = value === design.id;

          return (
            <button
              type="button"
              key={design.id}
              className={`experience-design-option design-option-${design.id} ${
                selected ? "is-selected" : ""
              }`}
              onClick={() => onChange(design.id)}
              aria-pressed={selected}
            >
              <div
                className={`design-art design-art-${design.id}`}
                style={{ "--design-accent": details.accent } as CSSProperties}
              >
                <span className="design-art-index">{designNumbers[index]}</span>
                <span className="design-art-symbol" aria-hidden="true">
                  {details.symbol}
                </span>

                {design.id === "design-1" && (
                  <div className="art-letter">
                    <i>{design.eyebrow}</i>
                    <b>{design.title}</b>
                    <span>{design.detail}</span>
                    <em>♡</em>
                  </div>
                )}

                {design.id === "design-2" && (
                  <div className="art-cinema">
                    <span className="art-cinema-orbit" />
                    <i>{design.eyebrow}</i>
                    <b>{design.title}</b>
                    <span className="art-cinema-line" />
                    <small>{design.detail}</small>
                  </div>
                )}

                {design.id === "design-3" && (
                  <div className="art-collage">
                    <span className="collage-photo collage-photo-one">
                      {details.symbol}
                    </span>
                    <span className="collage-photo collage-photo-two">✧</span>
                    <span className="collage-photo collage-photo-three">
                      {details.symbol}
                    </span>
                    <b>{design.title}</b>
                    <small>{design.eyebrow}</small>
                  </div>
                )}

                {design.id === "design-5" && (
                  <div className="art-living">
                    <span className="living-photo living-photo-a">♡</span>
                    <span className="living-photo living-photo-b">✦</span>
                    <span className="living-photo living-photo-c">✿</span>
                    <b>Tap a moment</b>
                    <small>PHOTOS WITH A STORY</small>
                  </div>
                )}

                {design.id === "design-6" && (
                  <div className="art-feelings">
                    <span>💗</span>
                    <span>✨</span>
                    <span>🫶</span>
                    <span>😊</span>
                    <span>🌻</span>
                    <span>🥹</span>
                    <b>Tap to feel</b>
                    <small>MESSAGES FROM THE HEART</small>
                  </div>
                )}

                {design.id === "design-4" && (
                  <div className="art-minimal">
                    <span className="minimal-rule" />
                    <i>{design.eyebrow}</i>
                    <b>{design.title}</b>
                    <small>{design.detail}</small>
                    <span className="minimal-seal">{details.symbol}</span>
                  </div>
                )}
              </div>

              <div className="design-option-copy">
                <div className="design-option-title">
                  <b>{design.name}</b>
                  {selected ? (
                    <span className="design-selected">
                      <Check size={13} />
                    </span>
                  ) : (
                    <ArrowUpRight size={15} />
                  )}
                </div>
                <p>{design.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      <style jsx>{`
        .experience-design-picker {
          width: 100%;
          color: #24232a;
        }

        .design-picker-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 17px;
        }

        .design-picker-kicker {
          display: block;
          margin-bottom: 7px;
          color: #8b7d82;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .design-picker-heading h3 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: clamp(21px, 3vw, 27px);
          font-weight: 500;
          letter-spacing: -0.7px;
        }

        .design-picker-heading p {
          max-width: 540px;
          margin: 6px 0 0;
          color: #77717a;
          font-size: 12px;
          line-height: 1.65;
        }

        .design-count {
          flex: none;
          padding: 7px 10px;
          border: 1px solid #e9e2e4;
          border-radius: 30px;
          color: #847b80;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .experience-design-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }

        .experience-design-option {
          min-width: 0;
          overflow: hidden;
          padding: 0;
          border: 1px solid #e9e4e5;
          border-radius: 15px;
          background: #fff;
          color: inherit;
          text-align: left;
          cursor: pointer;
          transition:
            border-color 0.2s,
            box-shadow 0.2s,
            transform 0.2s;
        }

        .experience-design-option:hover {
          transform: translateY(-2px);
          border-color: #c8aab4;
          box-shadow: 0 12px 28px #2a17200d;
        }

        .experience-design-option.is-selected {
          border: 2px solid #9e657b;
          box-shadow: 0 0 0 3px #9e657b12;
        }

        .design-art {
          position: relative;
          display: grid;
          min-height: 176px;
          overflow: hidden;
          place-items: center;
          padding: 16px;
          background: radial-gradient(
            circle at 50% 38%,
            color-mix(in srgb, var(--design-accent) 22%, white),
            #f5f0ef 70%
          );
          color: #3a3035;
        }

        .design-art-index {
          position: absolute;
          z-index: 3;
          top: 10px;
          left: 12px;
          color: #74646c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .design-art-symbol {
          position: absolute;
          top: 10px;
          right: 15px;
          color: var(--design-accent);
          font-family: Georgia, serif;
          font-size: 28px;
          opacity: 0.8;
        }

        .art-letter {
          display: flex;
          width: 76%;
          min-height: 130px;
          flex-direction: column;
          justify-content: center;
          gap: 9px;
          padding: 16px;
          border: 1px solid #fff;
          background: #fffdf9e8;
          box-shadow: 0 13px 30px #47313a18;
          transform: rotate(-2deg);
          text-align: center;
        }

        .art-letter i,
        .art-cinema i,
        .art-minimal i {
          color: var(--design-accent);
          font-size: 7px;
          font-style: normal;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .art-letter b {
          font-family: Georgia, serif;
          font-size: 17px;
          font-weight: 500;
          line-height: 1.15;
        }

        .art-letter span,
        .art-letter em {
          color: #8d7c82;
          font-size: 8px;
          font-style: normal;
        }

        .art-letter em {
          color: var(--design-accent);
          font-size: 18px;
        }

        .art-cinema {
          position: relative;
          display: flex;
          width: 100%;
          min-height: 144px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 9px;
          overflow: hidden;
          padding: 14px;
          background: linear-gradient(145deg, #1c1d28, #3d3038);
          color: white;
          text-align: center;
        }

        .art-cinema-orbit {
          position: absolute;
          width: 140px;
          height: 140px;
          border: 1px solid
            color-mix(in srgb, var(--design-accent) 70%, transparent);
          border-radius: 50%;
          box-shadow: 0 0 45px
            color-mix(in srgb, var(--design-accent) 24%, transparent);
        }

        .art-cinema i,
        .art-cinema b,
        .art-cinema small,
        .art-cinema-line {
          position: relative;
        }

        .art-cinema b {
          max-width: 210px;
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 500;
          line-height: 1.1;
        }

        .art-cinema-line {
          width: 45px;
          height: 1px;
          background: var(--design-accent);
        }

        .art-cinema small {
          color: #c9bdc2;
          font-size: 8px;
        }

        .art-collage {
          position: relative;
          width: 100%;
          min-height: 144px;
        }

        .collage-photo {
          position: absolute;
          display: grid;
          width: 65px;
          height: 83px;
          place-items: center;
          border: 5px solid #fff;
          background: color-mix(in srgb, var(--design-accent) 25%, #f4eae4);
          box-shadow: 0 9px 20px #33202a1c;
          color: var(--design-accent);
          font-family: Georgia, serif;
          font-size: 25px;
        }

        .collage-photo-one {
          top: 12px;
          left: 10%;
          transform: rotate(-11deg);
        }

        .collage-photo-two {
          top: 2px;
          left: calc(50% - 30px);
          background: #fffaf0;
          transform: rotate(5deg);
        }

        .collage-photo-three {
          top: 17px;
          right: 9%;
          transform: rotate(12deg);
        }

        .art-collage b,
        .art-collage small {
          position: absolute;
          right: 0;
          left: 0;
          text-align: center;
        }

        .art-collage b {
          bottom: 12px;
          color: #493b42;
          font-family: Georgia, serif;
          font-size: 15px;
          font-weight: 500;
        }

        .art-collage small {
          bottom: 0;
          color: #8a7b82;
          font-size: 7px;
          letter-spacing: 1px;
        }

        .art-minimal {
          position: relative;
          display: flex;
          width: 100%;
          min-height: 144px;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 10px;
          padding: 20px 24px;
          background: #f7f5f0;
          text-align: left;
        }

        .minimal-rule {
          width: 35px;
          height: 2px;
          background: var(--design-accent);
        }

        .art-minimal b {
          max-width: 220px;
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 400;
          line-height: 1.08;
        }

        .art-minimal small {
          color: #8a7d80;
          font-size: 8px;
        }

        .minimal-seal {
          position: absolute;
          right: 20px;
          bottom: 15px;
          color: var(--design-accent);
          font-size: 22px;
          opacity: 0.7;
        }

        .art-living,
        .art-feelings {
          position: relative;
          display: flex;
          width: 100%;
          min-height: 144px;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 7px;
          overflow: hidden;
          background: radial-gradient(circle at center, #fff 0, #e9e3e9 70%);
        }
        .living-photo {
          position: absolute;
          display: grid;
          width: 48px;
          height: 62px;
          place-items: center;
          border: 4px solid white;
          background: #d8b8c5;
          color: #765367;
          font-size: 20px;
          box-shadow: 0 7px 18px #38263830;
          animation: living-drift 4s ease-in-out infinite;
        }
        .living-photo-a {
          left: 13%;
          top: 20%;
          transform: rotate(-13deg);
        }
        .living-photo-b {
          right: 14%;
          top: 13%;
          background: #d8dfd0;
          animation-delay: -1.5s;
        }
        .living-photo-c {
          left: 42%;
          bottom: 20%;
          background: #e8d6b5;
          animation-delay: -2.5s;
        }
        .art-living b,
        .art-feelings b {
          z-index: 1;
          margin-top: 70px;
          font:
            500 16px Georgia,
            serif;
        }
        .art-living small,
        .art-feelings small {
          z-index: 1;
          font-size: 7px;
          letter-spacing: 1px;
          color: #81727c;
        }
        .art-feelings {
          flex-direction: row;
          flex-wrap: wrap;
          align-content: center;
          padding: 20px 30px;
          gap: 8px;
        }
        .art-feelings span {
          display: grid;
          width: 35px;
          height: 35px;
          place-items: center;
          border-radius: 50%;
          background: #fff9;
          box-shadow: 0 5px 15px #38263812;
          font-size: 20px;
          animation: feeling-bob 2.8s ease-in-out infinite;
        }
        .art-feelings span:nth-child(2n) {
          animation-delay: -1.2s;
        }
        .art-feelings b,
        .art-feelings small {
          width: 100%;
          text-align: center;
          margin: 0;
        }
        @keyframes living-drift {
          50% {
            translate: 0 -8px;
            rotate: 4deg;
          }
        }
        @keyframes feeling-bob {
          50% {
            translate: 0 -7px;
            scale: 1.08;
          }
        }
        .design-option-copy {
          padding: 12px 13px 14px;
        }

        .design-option-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          color: #332b30;
          font-size: 12px;
        }

        .design-option-title svg {
          flex: none;
          color: #9b7a87;
        }

        .design-selected {
          display: grid;
          width: 21px;
          height: 21px;
          place-items: center;
          border-radius: 50%;
          background: #9e657b;
          color: #fff;
        }

        .design-selected svg {
          color: #fff;
        }

        .design-option-copy p {
          margin: 5px 0 0;
          color: #817981;
          font-size: 10px;
          line-height: 1.55;
        }

        @media (max-width: 560px) {
          .experience-design-grid {
            gap: 9px;
          }

          .design-art {
            min-height: 145px;
            padding: 10px;
          }

          .art-letter {
            width: 88%;
            min-height: 116px;
            padding: 11px;
          }

          .art-letter b {
            font-size: 15px;
          }

          .art-cinema {
            min-height: 124px;
          }

          .art-cinema b {
            font-size: 16px;
          }

          .collage-photo {
            width: 51px;
            height: 68px;
          }

          .art-collage {
            min-height: 124px;
          }

          .art-minimal {
            min-height: 124px;
            padding: 14px;
          }

          .art-minimal b {
            font-size: 17px;
          }

          .design-option-copy {
            padding: 10px;
          }

          .design-option-title {
            font-size: 11px;
          }

          .design-option-copy p {
            font-size: 9px;
          }
        }

        @media (max-width: 360px) {
          .experience-design-grid {
            grid-template-columns: 1fr;
          }

          .design-art {
            min-height: 165px;
          }
        }
      `}</style>
    </section>
  );
}
