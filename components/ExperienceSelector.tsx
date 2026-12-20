"use client";

import type { ExperienceContent } from "@/lib/types";
import { Check, Sparkles, Heart, Sun, BookHeart, Moon } from "lucide-react";

type ExperienceTheme = ExperienceContent["theme"];

type Props = {
  value: ExperienceTheme;
  onChange: (theme: ExperienceTheme) => void;
};

const experiences: {
  id: ExperienceTheme;
  name: string;
  description: string;
  symbol: string;
  className: string;
  mood: string;
  detail: string;
  Icon: typeof Heart;
}[] = [
  {
    id: "rose",
    name: "The Love Letter",
    description: "A romantic, intimate experience for meaningful words.",
    symbol: "♡",
    className: "rose",
    mood: "ROMANTIC & TENDER",
    detail: "A letter written from the heart",
    Icon: Heart,
  },
  {
    id: "sunshine",
    name: "The Celebration",
    description: "A joyful experience for birthdays and special moments.",
    symbol: "✦",
    className: "sunshine",
    mood: "BRIGHT & JOYFUL",
    detail: "A little world full of happiness",
    Icon: Sun,
  },
  {
    id: "forest",
    name: "The Keepsake",
    description: "A warm experience for memories and appreciation.",
    symbol: "❀",
    className: "forest",
    mood: "WARM & NOSTALGIC",
    detail: "A collection of meaningful moments",
    Icon: BookHeart,
  },
  {
    id: "midnight",
    name: "The Midnight Story",
    description: "A dramatic, thoughtful experience for deeper feelings.",
    symbol: "✧",
    className: "midnight",
    mood: "DREAMY & CINEMATIC",
    detail: "A story beneath the stars",
    Icon: Moon,
  },
];

export default function ExperienceSelector({ value, onChange }: Props) {
  return (
    <section className="experience-selector">
      <div className="selector-heading">
        <div>
          <span className="selector-eyebrow">
            <Sparkles size={12} aria-hidden="true" />
            CHOOSE YOUR EXPERIENCE
          </span>
          <h2>Give your feelings their own little world.</h2>
          <p>
            Four different atmospheres. Choose the one that expresses your
            moment best.
          </p>
        </div>
        <div className="heading-decoration" aria-hidden="true">
          <Sparkles size={23} />
        </div>
      </div>

      <div
        className="experience-options"
        role="group"
        aria-label="Experience themes"
      >
        {experiences.map((experience) => {
          const selected = value === experience.id;
          const Icon = experience.Icon;

          return (
            <button
              type="button"
              key={experience.id}
              className={`experience-option ${experience.className} ${
                selected ? "selected" : ""
              }`}
              onClick={() => onChange(experience.id)}
              aria-pressed={selected}
              aria-label={`${experience.name}. ${experience.description}`}
            >
              <div className="experience-art">
                <div className="art-decoration decoration-one" />
                <div className="art-decoration decoration-two" />
                <div className="art-decoration decoration-three" />

                <div className="art-topline">
                  <span>YELEBE</span>
                  <Icon size={16} aria-hidden="true" />
                </div>

                <div className="art-center">
                  <span className="experience-symbol">{experience.symbol}</span>
                  <span className="art-title">{experience.name}</span>
                  <span className="art-detail">{experience.detail}</span>
                </div>

                <span className="art-bottomline">{experience.mood}</span>

                {selected && (
                  <span className="experience-selected" aria-label="Selected">
                    <Check size={15} strokeWidth={3} />
                  </span>
                )}
              </div>

              <div className="experience-option-info">
                <div className="option-title-row">
                  <strong>{experience.name}</strong>
                  {selected && <span className="selected-label">SELECTED</span>}
                </div>
                <span>{experience.description}</span>
                <div className="option-footer">
                  <span className="option-mood">{experience.mood}</span>
                  <span className="option-arrow" aria-hidden="true">
                    ↗
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <style jsx>{`
        .experience-selector {
          width: 100%;
          color: var(--foreground);
        }

        .selector-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 23px;
        }

        .selector-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: var(--accent, #b76e91);
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 2px;
        }

        .selector-heading h2 {
          margin: 10px 0 8px;
          font-size: clamp(20px, 4vw, 27px);
          line-height: 1.25;
          letter-spacing: -0.7px;
        }

        .selector-heading p {
          margin: 0;
          max-width: 520px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .heading-decoration {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 14px;
          background: color-mix(
            in srgb,
            var(--accent, #b76e91) 12%,
            transparent
          );
          color: var(--accent, #b76e91);
        }

        .experience-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .experience-option {
          min-width: 0;
          padding: 0;
          overflow: hidden;
          text-align: left;
          border: 2px solid var(--border, #e8e5eb);
          border-radius: 17px;
          background: var(--card, white);
          color: inherit;
          cursor: pointer;
          transition:
            border-color 0.22s ease,
            transform 0.22s ease,
            box-shadow 0.22s ease;
        }

        .experience-option:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px #00000012;
        }

        .experience-option:focus-visible {
          outline: 3px solid var(--accent, #b76e91);
          outline-offset: 4px;
        }

        .experience-option.selected {
          border-color: var(--accent, #b76e91);
          box-shadow:
            0 0 0 3px
              color-mix(in srgb, var(--accent, #b76e91) 13%, transparent),
            0 10px 25px #0000000d;
        }

        .experience-art {
          position: relative;
          min-height: 190px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          padding: 15px 18px 13px;
          overflow: hidden;
          isolation: isolate;
        }

        .rose .experience-art {
          background:
            radial-gradient(ellipse at 50% 65%, #f3b8c9 0%, transparent 48%),
            linear-gradient(145deg, #573246, #a65e7d 60%, #d49aae);
          color: #fff5f8;
        }

        .sunshine .experience-art {
          background:
            radial-gradient(circle at 50% 60%, #ffe8a9 0%, transparent 40%),
            linear-gradient(145deg, #92522f, #d99a53 60%, #f1c98b);
          color: #fff9e9;
        }

        .forest .experience-art {
          background:
            radial-gradient(ellipse at 50% 65%, #a9c7a0 0%, transparent 45%),
            linear-gradient(145deg, #263f35, #527d65 60%, #9bb39a);
          color: #f4fff4;
        }

        .midnight .experience-art {
          background:
            radial-gradient(circle at 50% 55%, #77709d 0%, transparent 38%),
            linear-gradient(145deg, #17172d, #343252 60%, #77708f);
          color: #f8f4ff;
        }

        .art-topline,
        .art-bottomline,
        .art-center {
          position: relative;
          z-index: 2;
        }

        .art-topline {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 4px;
          opacity: 0.85;
        }

        .art-center {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
        }

        .experience-symbol {
          font-family: Georgia, serif;
          font-size: 59px;
          line-height: 1;
          text-shadow: 0 7px 24px #0003;
          animation: float-symbol 4s ease-in-out infinite;
        }

        .art-title {
          font-family: Georgia, serif;
          font-size: clamp(17px, 2.5vw, 22px);
          font-style: italic;
          font-weight: 600;
          text-shadow: 0 3px 15px #0003;
        }

        .art-detail {
          font-size: 10px;
          opacity: 0.85;
          letter-spacing: 0.3px;
        }

        .art-bottomline {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 2px;
          opacity: 0.8;
        }

        .art-decoration {
          position: absolute;
          z-index: 0;
          border: 1px solid #ffffff30;
          border-radius: 50%;
          pointer-events: none;
        }

        .decoration-one {
          width: 180px;
          height: 180px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        .decoration-two {
          width: 235px;
          height: 235px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          border-style: dashed;
          opacity: 0.5;
        }

        .decoration-three {
          width: 280px;
          height: 280px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.25;
        }

        .sunshine .decoration-one {
          border-radius: 38%;
          transform: translate(-50%, -50%) rotate(25deg);
        }

        .forest .decoration-one {
          border-radius: 45% 55% 50% 40%;
          transform: translate(-50%, -50%) rotate(35deg);
        }

        .midnight .decoration-one {
          border-style: dashed;
        }

        .experience-selected {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 3;
          display: grid;
          place-items: center;
          width: 29px;
          height: 29px;
          border-radius: 50%;
          background: white;
          color: #473044;
          box-shadow: 0 3px 10px #0002;
        }

        .experience-option-info {
          display: flex;
          flex-direction: column;
          gap: 7px;
          padding: 14px 15px 12px;
        }

        .option-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .experience-option-info strong {
          font-size: 13px;
          font-weight: 800;
        }

        .selected-label {
          flex-shrink: 0;
          color: var(--accent, #b76e91);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .experience-option-info > span {
          min-height: 35px;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .option-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 9px;
          margin-top: 2px;
          border-top: 1px solid var(--border, #e8e5eb);
        }

        .option-mood {
          color: var(--muted);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .option-arrow {
          color: var(--accent, #b76e91);
          font-size: 16px;
          transition: transform 0.2s ease;
        }

        .experience-option:hover .option-arrow {
          transform: translate(2px, -2px);
        }

        @keyframes float-symbol {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @media (max-width: 540px) {
          .experience-options {
            gap: 11px;
          }

          .experience-art {
            min-height: 155px;
            padding: 12px;
          }

          .experience-symbol {
            font-size: 46px;
          }

          .art-title {
            font-size: 16px;
          }

          .experience-option-info {
            padding: 11px;
          }
        }

        @media (max-width: 380px) {
          .experience-options {
            grid-template-columns: 1fr;
          }

          .experience-art {
            min-height: 175px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .experience-option,
          .option-arrow {
            transition: none;
          }

          .experience-symbol {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
