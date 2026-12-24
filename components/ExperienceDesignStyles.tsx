export default function ExperienceDesignStyles() {
  return (
    <style jsx global>{`
      /* DESIGN 2 — CINEMATIC */
      :global(.recipient.design-design-2 .love-cover),
      :global(.recipient.design-design-2 .birthday-cover),
      :global(.recipient.design-design-2 .proposal-cover),
      :global(.recipient.design-design-2 .graduation-cover),
      :global(.recipient.design-design-2 .congrats-cover),
      :global(.recipient.design-design-2 .apology-cover),
      :global(.recipient.design-design-2 .appreciation-cover),
      :global(.recipient.design-design-2 .recipient-cover) {
        min-height: min(780px, 94svh);
        align-items: flex-start;
        justify-content: center;
        padding: clamp(42px, 9vw, 120px) clamp(24px, 10vw, 150px);
        text-align: left;
      }

      :global(.recipient.design-design-2 .love-cover h1),
      :global(.recipient.design-design-2 .birthday-cover h1),
      :global(.recipient.design-design-2 .proposal-cover h1),
      :global(.recipient.design-design-2 .graduation-cover h1),
      :global(.recipient.design-design-2 .congrats-cover h1),
      :global(.recipient.design-design-2 .apology-cover h1),
      :global(.recipient.design-design-2 .appreciation-cover h1),
      :global(.recipient.design-design-2 .recipient-cover h1) {
        max-width: 760px;
        text-align: left;
      }

      :global(.recipient.design-design-2 .love-cover p),
      :global(.recipient.design-design-2 .birthday-cover p),
      :global(.recipient.design-design-2 .proposal-cover p),
      :global(.recipient.design-design-2 .graduation-cover p),
      :global(.recipient.design-design-2 .congrats-cover p),
      :global(.recipient.design-design-2 .apology-cover p),
      :global(.recipient.design-design-2 .appreciation-cover p),
      :global(.recipient.design-design-2 .recipient-cover p) {
        max-width: 470px;
        text-align: left;
      }

      :global(.recipient.design-design-2 .love-intro),
      :global(.recipient.design-design-2 .birthday-introduction),
      :global(.recipient.design-design-2 .proposal-chapter),
      :global(.recipient.design-design-2 .graduation-hero),
      :global(.recipient.design-design-2 .congrats-hero),
      :global(.recipient.design-design-2 .apology-intro),
      :global(.recipient.design-design-2 .appreciation-hero),
      :global(.recipient.design-design-2 .recipient-story) {
        display: grid;
        grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
        align-items: center;
        gap: clamp(24px, 5vw, 72px);
      }

      /* DESIGN 3 — SCRAPBOOK */
      :global(.recipient.design-design-3 .love-cover),
      :global(.recipient.design-design-3 .birthday-cover),
      :global(.recipient.design-design-3 .proposal-cover),
      :global(.recipient.design-design-3 .graduation-cover),
      :global(.recipient.design-design-3 .congrats-cover),
      :global(.recipient.design-design-3 .apology-cover),
      :global(.recipient.design-design-3 .appreciation-cover),
      :global(.recipient.design-design-3 .recipient-cover) {
        min-height: min(760px, 92svh);
        padding: clamp(28px, 5vw, 70px) clamp(18px, 5vw, 70px);
        border: 12px solid
          color-mix(in srgb, var(--classic-accent, #b6a0a8) 20%, transparent);
        border-radius: 26px;
        margin: clamp(12px, 3vw, 38px);
        box-shadow: 0 22px 80px #1b101b22;
      }

      :global(.recipient.design-design-3 .love-photo-grid),
      :global(.recipient.design-design-3 .birthday-gallery),
      :global(.recipient.design-design-3 .proposal-photo-row),
      :global(.recipient.design-design-3 .graduation-photo-grid),
      :global(.recipient.design-design-3 .congrats-photo-grid),
      :global(.recipient.design-design-3 .apology-photo-grid),
      :global(.recipient.design-design-3 .appreciation-photo-grid),
      :global(.recipient.design-design-3 .memory-grid) {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        align-items: center;
        gap: 16px;
      }

      :global(.recipient.design-design-3 .love-photo),
      :global(.recipient.design-design-3 .graduation-photo),
      :global(.recipient.design-design-3 .congrats-photo),
      :global(.recipient.design-design-3 .apology-photo),
      :global(.recipient.design-design-3 .appreciation-photo),
      :global(.recipient.design-design-3 .memory-photo) {
        border: 8px solid #fff;
        border-radius: 3px;
        box-shadow: 0 12px 30px #17101828;
      }

      :global(.recipient.design-design-3 .love-letter),
      :global(.recipient.design-design-3 .birthday-letter),
      :global(.recipient.design-design-3 .proposal-letter),
      :global(.recipient.design-design-3 .graduation-letter),
      :global(.recipient.design-design-3 .congrats-letter),
      :global(.recipient.design-design-3 .apology-letter),
      :global(.recipient.design-design-3 .appreciation-letter),
      :global(.recipient.design-design-3 .letter-card) {
        transform: rotate(-1deg);
        border-radius: 4px;
        box-shadow: 0 18px 45px #20121b20;
      }

      /* DESIGN 4 — MINIMAL EDITORIAL */
      :global(.recipient.design-design-4 .love-cover),
      :global(.recipient.design-design-4 .birthday-cover),
      :global(.recipient.design-design-4 .proposal-cover),
      :global(.recipient.design-design-4 .graduation-cover),
      :global(.recipient.design-design-4 .congrats-cover),
      :global(.recipient.design-design-4 .apology-cover),
      :global(.recipient.design-design-4 .appreciation-cover),
      :global(.recipient.design-design-4 .recipient-cover) {
        min-height: min(820px, 96svh);
        align-items: flex-end;
        justify-content: flex-end;
        padding: clamp(40px, 11vw, 150px) clamp(24px, 11vw, 160px);
        text-align: right;
      }

      :global(.recipient.design-design-4 .love-cover h1),
      :global(.recipient.design-design-4 .birthday-cover h1),
      :global(.recipient.design-design-4 .proposal-cover h1),
      :global(.recipient.design-design-4 .graduation-cover h1),
      :global(.recipient.design-design-4 .congrats-cover h1),
      :global(.recipient.design-design-4 .apology-cover h1),
      :global(.recipient.design-design-4 .appreciation-cover h1),
      :global(.recipient.design-design-4 .recipient-cover h1),
      :global(.recipient.design-design-4 .love-cover p),
      :global(.recipient.design-design-4 .birthday-cover p),
      :global(.recipient.design-design-4 .proposal-cover p),
      :global(.recipient.design-design-4 .graduation-cover p),
      :global(.recipient.design-design-4 .congrats-cover p),
      :global(.recipient.design-design-4 .apology-cover p),
      :global(.recipient.design-design-4 .appreciation-cover p),
      :global(.recipient.design-design-4 .recipient-cover p) {
        max-width: 560px;
        text-align: right;
      }

      :global(.recipient.design-design-4 .love-letter),
      :global(.recipient.design-design-4 .birthday-letter),
      :global(.recipient.design-design-4 .proposal-letter),
      :global(.recipient.design-design-4 .graduation-letter),
      :global(.recipient.design-design-4 .congrats-letter),
      :global(.recipient.design-design-4 .apology-letter),
      :global(.recipient.design-design-4 .appreciation-letter),
      :global(.recipient.design-design-4 .letter-card) {
        max-width: 720px;
        margin-inline: auto;
        padding: clamp(32px, 6vw, 80px);
        border-radius: 2px;
        box-shadow: none;
      }

      :global(.recipient.design-design-4 .love-memories),
      :global(.recipient.design-design-4 .birthday-gallery),
      :global(.recipient.design-design-4 .proposal-memories),
      :global(.recipient.design-design-4 .graduation-gallery),
      :global(.recipient.design-design-4 .congrats-gallery),
      :global(.recipient.design-design-4 .apology-memories),
      :global(.recipient.design-design-4 .appreciation-gallery),
      :global(.recipient.design-design-4 .memory-wall) {
        max-width: 980px;
        margin-inline: auto;
        padding-block: clamp(55px, 9vw, 120px);
      }

      /* DESIGN 5 AND 6 — distinct interactive compositions */
      :global(.recipient.design-design-5),
      :global(.recipient.design-design-6) {
        min-height: 100vh;
      }

      .feeling-message-editor > p {
        margin: 5px 0 14px;
        color: #77717a;
        font-size: 12px;
        line-height: 1.6;
      }
      .feeling-edit-row {
        display: grid;
        grid-template-columns: 52px minmax(0, 1fr);
        gap: 10px;
        margin: 10px 0;
        padding: 12px;
        border: 1px solid #e9e2e4;
        border-radius: 12px;
        background: #fff;
      }
      .feeling-edit-row > input {
        width: 52px;
        height: 48px;
        border: 1px solid #e6dfe3;
        border-radius: 10px;
        background: #faf8fa;
        text-align: center;
        font-size: 25px;
      }
      .feeling-edit-row > div {
        display: grid;
        gap: 7px;
        min-width: 0;
      }
      .feeling-edit-row > div input,
      .feeling-edit-row textarea {
        width: 100%;
        min-width: 0;
        padding: 9px 10px;
        border: 1px solid #e6dfe3;
        border-radius: 8px;
        background: #fff;
        color: #342c33;
        font: inherit;
        font-size: 12px;
      }
      .feeling-edit-row textarea {
        resize: vertical;
        line-height: 1.5;
      }

      /* FRIENDSHIP */
      :global(.recipient.occasion-friendship .recipient-cover) {
        background-image:
          radial-gradient(circle at 16% 20%, #d9eadb 0 8%, transparent 9%),
          radial-gradient(circle at 82% 75%, #f3d9ad 0 7%, transparent 8%);
      }

      :global(.recipient.occasion-friendship .cover-flower) {
        transform: rotate(-12deg);
      }

      :global(.recipient.occasion-friendship .recipient-story) {
        border-radius: 34px 4px 34px 4px;
      }

      /* MEMORY */
      :global(.recipient.occasion-memory .recipient-cover) {
        background-image: linear-gradient(
          135deg,
          #e9dfce,
          #b9aa91 52%,
          #6f796c
        );
      }

      :global(.recipient.occasion-memory .cover-flower) {
        border-radius: 4px;
        transform: rotate(45deg);
      }

      :global(.recipient.occasion-memory .letter-card) {
        border-radius: 2px;
        border-top: 5px solid #9b896d;
      }

      /* OTHER / PERSONAL SURPRISE */
      :global(.recipient.occasion-other .recipient-cover) {
        background-image:
          radial-gradient(ellipse at 75% 22%, #c9c0df 0, transparent 34%),
          linear-gradient(145deg, #282537, #55516a);
      }

      :global(.recipient.occasion-other .cover-flower) {
        border-radius: 50%;
        box-shadow: 0 0 70px #c9c0df55;
      }

      @media (max-width: 700px) {
        :global(.recipient.design-design-2 .love-intro),
        :global(.recipient.design-design-2 .birthday-introduction),
        :global(.recipient.design-design-2 .proposal-chapter),
        :global(.recipient.design-design-2 .graduation-hero),
        :global(.recipient.design-design-2 .congrats-hero),
        :global(.recipient.design-design-2 .apology-intro),
        :global(.recipient.design-design-2 .appreciation-hero),
        :global(.recipient.design-design-2 .recipient-story) {
          grid-template-columns: 1fr;
        }

        :global(.recipient.design-design-2 .love-cover),
        :global(.recipient.design-design-2 .birthday-cover),
        :global(.recipient.design-design-2 .proposal-cover),
        :global(.recipient.design-design-2 .graduation-cover),
        :global(.recipient.design-design-2 .congrats-cover),
        :global(.recipient.design-design-2 .apology-cover),
        :global(.recipient.design-design-2 .appreciation-cover),
        :global(.recipient.design-design-2 .recipient-cover) {
          padding: 70px 25px;
        }

        :global(.recipient.design-design-3 .love-cover),
        :global(.recipient.design-design-3 .birthday-cover),
        :global(.recipient.design-design-3 .proposal-cover),
        :global(.recipient.design-design-3 .graduation-cover),
        :global(.recipient.design-design-3 .congrats-cover),
        :global(.recipient.design-design-3 .apology-cover),
        :global(.recipient.design-design-3 .appreciation-cover),
        :global(.recipient.design-design-3 .recipient-cover) {
          margin: 8px;
          border-width: 6px;
        }

        :global(.recipient.design-design-4 .love-cover),
        :global(.recipient.design-design-4 .birthday-cover),
        :global(.recipient.design-design-4 .proposal-cover),
        :global(.recipient.design-design-4 .graduation-cover),
        :global(.recipient.design-design-4 .congrats-cover),
        :global(.recipient.design-design-4 .apology-cover),
        :global(.recipient.design-design-4 .appreciation-cover),
        :global(.recipient.design-design-4 .recipient-cover) {
          padding: 75px 25px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        :global(.recipient.design-design-2 *),
        :global(.recipient.design-design-3 *),
        :global(.recipient.design-design-4 *) {
          scroll-behavior: auto;
          transition-duration: 0.01ms !important;
          animation-duration: 0.01ms !important;
        }
      }
    `}</style>
  );
}
