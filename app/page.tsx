"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  Sparkles,
  Camera,
  Play,
  MailOpen,
} from "lucide-react";

const moments = [
  {
    name: "Birthday",
    sub: "Make their day feel like magic",
    key: "birthday",
    tag: "MAKE A WISH",
    icon: "🎂",
    tone: "birthday",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9deBad1d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Love",
    sub: "A little world, just for two",
    key: "love",
    tag: "FROM THE HEART",
    icon: "💌",
    tone: "love",
    image:
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Friendship",
    sub: "For your favorite kind of chaos",
    key: "friendship",
    tag: "MY PERSON",
    icon: "🫶",
    tone: "friendship",
    image:
      "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Apology",
    sub: "Say it gently. Say it honestly.",
    key: "apology",
    tag: "A NEW BEGINNING",
    icon: "🌷",
    tone: "apology",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Congratulations",
    sub: "Make their big moment shine",
    key: "congratulations",
    tag: "YOU DID IT",
    icon: "✨",
    tone: "congrats",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Memories",
    sub: "Keep the good days close",
    key: "memory",
    tag: "REMEMBER THIS",
    icon: "📸",
    tone: "memory",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=85",
  },
];

export default function Home() {
  return (
    <main className="ye-home">
      <div className="announcement">
        <span className="announcement-spark">✦</span> A little more magic in the
        moments that matter <span className="announcement-am">የልቤ</span>
      </div>

      <section className="ye-hero">
        <div className="ye-hero-wash wash-one" />
        <div className="ye-hero-wash wash-two" />
        <div className="ye-hero-grain" />

        <div className="ye-hero-inner wrap">
          <div className="ye-hero-copy">
            <div className="ye-kicker">
              <span className="kicker-line" /> NOT JUST A GIFT. A FEELING.
            </div>

            <h1>
              Make them feel
              <br />
              like <em>the whole</em>
              <br />
              <span>universe.</span>
            </h1>

            <p className="ye-hero-desc">
              Turn your feelings into a little world they can open. Fill it with
              your photos, your words, and surprises they’ll never see coming.
            </p>

            <div className="ye-hero-buttons">
              <Link href="/create" className="ye-primary-btn">
                Create something beautiful <ArrowUpRight size={18} />
              </Link>

              <a className="ye-watch" href="#how">
                <span>
                  <Play size={12} fill="currentColor" />
                </span>{" "}
                See how it works
              </a>
            </div>

            <div className="ye-social-proof">
              <div className="proof-avatars">
                <span>♡</span>
                <span>✿</span>
                <span>✦</span>
                <span>+</span>
              </div>

              <div>
                <strong>Made for your favorite people</strong>
                <small>One link. A whole lot of feeling.</small>
              </div>
            </div>
          </div>

          <div
            className="ye-stage"
            aria-label="A preview of a personalized digital gift"
          >
            <div className="stage-halo" />
            <div className="stage-orbit orbit-a" />
            <div className="stage-orbit orbit-b" />

            <div className="stage-floating stage-note">
              <span className="note-pin">✦</span>
              <small>A NOTE FOR YOU</small>
              <strong>
                You make
                <br />
                ordinary days
                <br />
                <em>feel golden.</em>
              </strong>
              <i>with love, always ♡</i>
            </div>

            <div className="stage-photo photo-one">
              <img
                src="https://images.unsplash.com/photo-1511988647509-a57c8a288659?auto=format&fit=crop&w=600&q=85"
                alt="Friends sharing a happy moment"
              />
              <span>the best days ✿</span>
            </div>

            <div className="stage-photo photo-two">
              <img
                src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=600&q=85"
                alt="A couple holding hands"
              />
              <span>my favorite person</span>
            </div>

            <div className="stage-gift">
              <div className="gift-topline">
                <span>Y / 001</span>
                <span>MADE WITH FEELING</span>
              </div>

              <div className="gift-glow-icon">♡</div>
              <div className="gift-script">to my</div>

              <h2>
                favorite
                <br />
                <em>human.</em>
              </h2>

              <p>
                There are a thousand things
                <br />I could say…
              </p>

              <div className="gift-bottom">
                <span>OPEN YOUR LITTLE WORLD</span>
                <ArrowUpRight size={15} />
              </div>
            </div>

            <div className="stage-sticker sticker-heart">♡</div>
            <div className="stage-sticker sticker-flower">✿</div>
            <div className="stage-sticker sticker-star">✧</div>

            <div className="stage-caption">
              <span className="caption-dot" /> A SURPRISE, MADE JUST FOR THEM
            </div>
          </div>
        </div>

        <div className="hero-scroll wrap">
          <span>SCROLL TO FEEL SOMETHING</span>
          <span className="scroll-line" />
        </div>
      </section>

      <section className="ye-marquee">
        <div className="marquee-track">
          <span>LOVE</span>
          <i>✳</i>
          <span>FRIENDSHIP</span>
          <i>♡</i>
          <span>BIRTHDAYS</span>
          <i>✳</i>
          <span>MEMORIES</span>
          <i>✦</i>
          <span>JUST BECAUSE</span>
          <i>♡</i>
          <span>LOVE</span>
          <i>✳</i>
          <span>FRIENDSHIP</span>
          <i>♡</i>
          <span>BIRTHDAYS</span>
          <i>✳</i>
          <span>MEMORIES</span>
          <i>✦</i>
          <span>JUST BECAUSE</span>
          <i>♡</i>
        </div>
      </section>

      <section className="ye-occasions" id="occasions">
        <div className="wrap">
          <div className="ye-section-top">
            <div>
              <div className="ye-kicker ye-kicker-dark">
                PICK A FEELING <span>✦</span>
              </div>

              <h2>
                Every occasion deserves
                <br />
                <em>a little extra magic.</em>
              </h2>
            </div>

            <p>
              Start with the moment.
              <br />
              We’ll help you make it unforgettable.
            </p>
          </div>

          <div className="ye-moment-grid">
            {moments.map((m, i) => (
              <Link
                href={`/create?occasion=${m.key}`}
                key={m.key}
                className={`ye-moment-card ${m.tone}`}
              >
                <div className="moment-image">
                  <img src={m.image} alt="" />
                  <div className="moment-image-shade" />
                  <span className="moment-number">0{i + 1}</span>
                  <span className="moment-emoji">{m.icon}</span>
                  <span className="moment-open">
                    <ArrowUpRight size={19} />
                  </span>
                </div>

                <div className="moment-copy">
                  <small>{m.tag}</small>
                  <h3>{m.name}</h3>
                  <p>{m.sub}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="occasion-bottom">
            <span>YOUR FEELING, YOUR WAY.</span>
            <Link href="/create">
              Create your own moment <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="ye-showcase">
        <div className="showcase-orb orb-left" />

        <div className="wrap showcase-inner">
          <div className="showcase-copy">
            <div className="ye-kicker">A LINK THAT OPENS A WORLD</div>

            <h2>
              Not another card.
              <br />
              <em>A moment they step into.</em>
            </h2>

            <p>
              Imagine their name on the screen. Your photos drifting into view.
              A letter that unfolds. A hidden message waiting for the right tap.
              That’s Yelebe.
            </p>

            <Link href="/create" className="ye-light-btn">
              Make their little world <ArrowUpRight size={17} />
            </Link>

            <div className="showcase-perks">
              <span>
                <Sparkles size={15} /> Interactive surprises
              </span>
              <span>
                <Camera size={15} /> Your own memories
              </span>
              <span>
                <Heart size={15} /> Made with love
              </span>
            </div>
          </div>

          <div className="showcase-collage">
            <div className="collage-back">
              <span>OUR STORY</span>
              <div className="collage-sun">☼</div>
              <strong>
                All the little
                <br />
                <em>things.</em>
              </strong>
              <small>tap to explore ↗</small>
            </div>

            <div className="collage-polaroid">
              <img
                src="https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=700&q=85"
                alt="A joyful celebration"
              />
              <span>remember this day? ♡</span>
            </div>

            <div className="collage-message">
              <MailOpen size={20} />
              <small>A LITTLE SECRET</small>
              <strong>
                There's one
                <br />
                more thing…
              </strong>
              <span>tap to reveal ✦</span>
            </div>

            <div className="collage-confetti">✦　✧　✿</div>
          </div>
        </div>
      </section>

      <section className="ye-how wrap" id="how">
        <div className="how-heading">
          <div className="ye-kicker ye-kicker-dark">THREE LITTLE STEPS</div>

          <h2>
            Easy to make.
            <br />
            <em>Impossible to forget.</em>
          </h2>

          <p>
            No design skills. No complicated setup.
            <br />
            Just a feeling you want to share.
          </p>
        </div>

        <div className="how-cards">
          <article className="how-card how-a">
            <span className="how-count">01 / CHOOSE</span>

            <div className="how-illustration choose-illustration">
              <div className="mini-window">
                <div className="mini-window-dots">● ● ●</div>
                <div className="mini-choice c-one">🎂 Birthday</div>
                <div className="mini-choice c-two">💌 Love</div>
                <div className="mini-choice c-three">✿ Friendship</div>
              </div>
              <span className="illus-spark">✧</span>
            </div>

            <h3>Choose your moment</h3>
            <p>
              Birthday, love, friendship, apology — begin with what you want
              them to feel.
            </p>
          </article>

          <article className="how-card how-b">
            <span className="how-count">02 / PERSONALIZE</span>

            <div className="how-illustration personalize-illustration">
              <div className="mini-polaroid">
                <div>✿</div>
                <small>our favorite memory</small>
              </div>

              <div className="mini-letter">
                A little note
                <br />
                <em>just for you.</em>
                <span>♡</span>
              </div>

              <span className="illus-spark">✦</span>
            </div>

            <h3>Make it yours</h3>
            <p>
              Add photos, a personal message, hidden notes, and delightful
              little details.
            </p>
          </article>

          <article className="how-card how-c">
            <span className="how-count">03 / SEND</span>

            <div className="how-illustration send-illustration">
              <div className="mini-phone">
                <div className="phone-heart">♡</div>
                <strong>
                  for you,
                  <br />
                  <em>always.</em>
                </strong>
                <span>OPEN YOUR GIFT ↗</span>
              </div>

              <div className="send-spark">✧</div>
            </div>

            <h3>Send the feeling</h3>
            <p>
              Share one special link. They open it on any phone — no account
              needed.
            </p>
          </article>
        </div>
      </section>
      <section className="ye-how wrap" id="relationship-tips">
        <div className="how-heading">
          <div className="ye-kicker ye-kicker-dark">
            WORDS THAT BRING PEOPLE CLOSER
          </div>

          <h2>
            Not sure what to say?
            <br />
            <em>Start with your feelings.</em>
          </h2>

          <p>
            Sometimes the hardest part of connecting with someone is finding the
            right words. Whether you are starting a conversation, expressing
            love, or planning a surprise, a thoughtful message can make a
            difference.
          </p>
        </div>

        <div className="how-cards">
          <article className="how-card">
            <span className="how-count">01 / START A CONVERSATION</span>
            <h3>How to chat with a girl online</h3>
            <p>
              Start naturally. Ask about her interests, listen to her answers,
              be respectful, and avoid forcing a conversation. Genuine curiosity
              is better than memorized pickup lines.
            </p>
          </article>

          <article className="how-card">
            <span className="how-count">02 / EXPRESS YOUR FEELINGS</span>
            <h3>What to say to someone you like</h3>
            <p>
              Be honest and personal. Share what you appreciate about them, tell
              them how they make you feel, and use thoughtful romantic messages
              instead of generic copied words.
            </p>
          </article>

          <article className="how-card">
            <span className="how-count">03 / MAKE THEM SMILE</span>
            <h3>Creative ways to surprise someone online</h3>
            <p>
              Turn your birthday wishes, love messages, apologies, and favorite
              memories into a personalized digital experience they can open
              through one special link.
            </p>
          </article>
        </div>

        <div className="how-heading" style={{ marginTop: "48px" }}>
          <h3>በአማርኛ</h3>
          <p>
            ከምትወዱት ሰው ጋር እንዴት ውይይት መጀመር እንደሚቻል፣ የፍቅር ስሜትን በቃላት እንዴት መግለጽ እንደሚቻል
            እና በዲጂታል ስጦታ እንዴት ሰውን ማስደሰት እንደሚቻል ይወቁ።
          </p>

          <h3 style={{ marginTop: "24px" }}>ብትግርኛ</h3>
          <p>
            ምስ እትፈትውዎ ሰብ ብኸመይ ዕላል ከም እትጅምሩ፣ ስምዒትኩም ብቃላት ብኸመይ ከም እትገልጹን ብዲጂታላዊ
            ህያብ ከመይ ጌርኩም ከም እተሐጉስዎምን ተማሃሩ።
          </p>
        </div>

        <div style={{ marginTop: "28px" }}>
          <Link href="/create" className="ye-primary-btn">
            Create a personal surprise <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section
        id="contact"
        style={{
          padding: "90px 24px",
          background: "#f8f5f1",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>
          <div className="ye-kicker ye-kicker-dark">
            WE WOULD LOVE TO HEAR FROM YOU
          </div>

          <h2
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", margin: "18px 0" }}
          >
            Have something <em>on your heart?</em>
          </h2>

          <p style={{ lineHeight: 1.8, color: "#666", marginBottom: 28 }}>
            Questions, feedback, ideas, or partnership opportunities? We’re
            always happy to hear from you. Send us a message and let’s make
            something meaningful together.
          </p>

          <a
            href="mailto:yelebeemotion@gmail.com?subject=Hello%20Yelebe"
            className="ye-primary-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
            }}
          >
            <MailOpen size={18} />
            Contact Yelebe
            <ArrowUpRight size={18} />
          </a>

          <p style={{ marginTop: 22 }}>
            <a
              href="mailto:yelebeemotion@gmail.com"
              style={{ color: "#777", textDecoration: "none" }}
            >
              yelebeemotion@gmail.com
            </a>
          </p>
        </div>
      </section>
      <section className="ye-final-cta">
        <div className="cta-floating cta-one">♡</div>
        <div className="cta-floating cta-two">✦</div>
        <div className="cta-floating cta-three">✿</div>

        <div className="cta-content">
          <div className="ye-kicker">SOMEONE CAME TO MIND, DIDN’T THEY?</div>

          <h2>
            Go make their
            <br />
            <em>day a little brighter.</em>
          </h2>

          <p>
            The best gifts aren’t always things. Sometimes, they’re feelings.
          </p>

          <Link href="/create" className="ye-primary-btn ye-cta-button">
            Create a gift for them <ArrowUpRight size={18} />
          </Link>

          <small>Free to create · Beautiful to open · Made for sharing</small>
        </div>
      </section>

      <footer className="ye-footer wrap">
        <Link className="ye-brand" href="/">
          <span className="ye-brand-symbol">y</span>
          <span>
            yelebe<small>የልቤ</small>
          </span>
        </Link>

        <p>Make every moment mean more.</p>

        <div>
          <Link href="/pricing">Pricing</Link>
          <Link href="/support">Support</Link>
          <a href="#contact">Contact Us</a>
        </div>

        <small>© {new Date().getFullYear()} Yelebe · Made with ♡</small>
      </footer>
    </main>
  );
}
