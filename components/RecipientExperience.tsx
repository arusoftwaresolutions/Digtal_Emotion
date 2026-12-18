"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import type { ExperienceContent } from "@/lib/types";
import { Heart, ArrowDown } from "lucide-react";
export default function RecipientExperience({
  title,
  occasion,
  content,
  branded = true,
}: {
  title: string;
  occasion: string;
  content: ExperienceContent;
  branded?: boolean;
}) {
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(false);
  const params = useParams<{ slug: string }>();
  async function report() {
    const reason = window.prompt(
      "Why are you reporting this experience? (spam, abuse, privacy, copyright, other)",
    );
    if (!reason) return;
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: params.slug, reason }),
    });
    if (response.ok) setReported(true);
    else
      window.alert("We could not submit your report. Please try again later.");
  }
  return (
    <main
      lang={content.language}
      aria-label={title}
      className={`recipient theme-${content.theme} ${content.effects.floatingPhotos ? "floating-photos" : ""}`}
    >
      <div className="recipient-grain" />
      {opened && content.effects.confetti && (
        <div className="confetti-layer" aria-hidden="true" />
      )}
      <div className="recipient-top">
        <span>
          {branded ? (
            <>
              YELEBE <i>♥</i>
            </>
          ) : (
            "A PERSONAL MOMENT"
          )}
        </span>
        <span>A MOMENT MADE FOR YOU</span>
      </div>
      {!opened ? (
        <section className="recipient-cover">
          <div className="cover-orbit">✧</div>
          <div className="cover-flower">
            {occasion === "birthday"
              ? "✿"
              : occasion === "love"
                ? "♡"
                : occasion === "friendship"
                  ? "✺"
                  : occasion === "memory"
                    ? "❋"
                    : "✧"}
          </div>
          <div className="cover-kicker">A LITTLE SOMETHING FOR</div>
          <h1>{content.to}</h1>
          <p>{content.opening}</p>
          <button className="open-gift" onClick={() => setOpened(true)}>
            <span>OPEN YOUR MOMENT</span>
            <Heart size={16} />
          </button>
          <small>Created with care by {content.from}</small>
        </section>
      ) : (
        <section className="recipient-story">
          <div className="story-heading">
            <span>FOR {content.to.toUpperCase()}</span>
            <h1>{content.opening}</h1>
            <div className="story-divider">✧　♡　✧</div>
          </div>
          <article className="letter-card">
            <p className="letter-label">
              A NOTE FROM {content.from.toUpperCase()}
            </p>
            <p className="letter-message">{content.message}</p>
            <div className="letter-sign">With love, {content.from}</div>
          </article>
          {content.effects.musicUrl && (
            <div className="recipient-audio">
              <audio controls loop src={content.effects.musicUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          )}
          {content.photos.length > 0 && (
            <section className="memory-wall">
              <div className="memory-heading">
                <span>THE LITTLE THINGS</span>
                <h2>Moments worth keeping.</h2>
              </div>
              <div className="memory-grid">
                {content.photos.map((photo, i) => (
                  <figure
                    className={`memory-photo photo-${i % 4}`}
                    key={photo.id}
                  >
                    <img
                      src={photo.url || ""}
                      alt={photo.alt || photo.caption}
                    />
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
          {content.reveal && (
            <section className="surprise-section">
              <div className="surprise-seal">✧</div>
              <p>ONE MORE THING…</p>
              {revealed ? (
                <div className="revealed-note">{content.reveal}</div>
              ) : (
                <button
                  className="reveal-button"
                  onClick={() => setRevealed(true)}
                >
                  Tap to reveal your surprise <ArrowDown size={16} />
                </button>
              )}
            </section>
          )}
          <div className="recipient-finale">
            <div>✦</div>
            <h2>
              {content.closing ||
                "Some feelings deserve their own little world."}
            </h2>
            <p>{branded ? "Made with love, on Yelebe." : "Made with love."}</p>
            <Heart size={18} />
          </div>
        </section>
      )}
      <footer className="recipient-footer">
        {branded && (
          <>
            <span>
              YELEBE <i>♥</i>
            </span>
            <span>MAKE EVERY MOMENT MEAN MORE</span>
          </>
        )}
        {params.slug && (
          <button className="report-link" onClick={report} disabled={reported}>
            {reported ? "Report received" : "Report this experience"}
          </button>
        )}
      </footer>
    </main>
  );
}
