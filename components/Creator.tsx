"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/supabase/client";
import {
  DEFAULT_CONTENT,
  type ExperienceContent,
  type Occasion,
  OCCASIONS,
} from "@/lib/types";
import RecipientExperience from "./RecipientExperience";
import {
  ArrowLeft,
  ImagePlus,
  Eye,
  Save,
  Send,
  Trash2,
  Copy,
  LoaderCircle,
  Sparkles,
  Check,
} from "lucide-react";
const labels: Record<Occasion, string> = {
  birthday: "Birthday",
  love: "Love",
  friendship: "Friendship",
  apology: "Apology",
  congratulations: "Congratulations",
  memory: "Memories",
  other: "Something else",
};
const themes: Record<Occasion, ExperienceContent["theme"]> = {
  birthday: "sunshine",
  love: "rose",
  friendship: "forest",
  apology: "midnight",
  congratulations: "sunshine",
  memory: "forest",
  other: "midnight",
};
export default function Creator() {
  const params = useSearchParams();
  const router = useRouter();
  const existingId = params.get("id");
  const selected = (params.get("occasion") || "birthday") as Occasion;
  const [id, setId] = useState(existingId || "");
  const [title, setTitle] = useState("A little something for you");
  const [occasion, setOccasion] = useState<Occasion>(
    OCCASIONS.includes(selected) ? selected : "birthday",
  );
  const [content, setContent] = useState<ExperienceContent>({
    ...DEFAULT_CONTENT,
    theme: themes[OCCASIONS.includes(selected) ? selected : "birthday"],
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [published, setPublished] = useState("");
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(!!existingId);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [maxPhotos, setMaxPhotos] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [expiryDays, setExpiryDays] = useState("7");
  useEffect(() => {
    let live = true;
    void authFetch("/api/account")
      .then((r) => r.json())
      .then((d) => {
        if (live && d.plan === "premium") {
          setMaxPhotos(12);
          setIsPremium(true);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!existingId) return;
    let live = true;
    (async () => {
      try {
        const r = await authFetch("/api/experiences");
        const d = await r.json();
        const item = (d.experiences || []).find(
          (x: any) => x.id === existingId,
        );
        if (!item) throw new Error("Draft not found.");
        if (live) {
          setId(item.id);
          setTitle(item.title);
          setOccasion(item.occasion);
          setContent({ ...DEFAULT_CONTENT, ...item.content });
        }
      } catch (e) {
        setNotice(e instanceof Error ? e.message : "Could not open draft.");
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [existingId]);
  function patch<K extends keyof ExperienceContent>(
    key: K,
    value: ExperienceContent[K],
  ) {
    setContent((prev) => ({ ...prev, [key]: value }));
  }
  async function upload(files: FileList | null) {
    if (!files) return;
    if (!isPremium) {
      setNotice("Photo uploads are a Premium feature.");
      return;
    }
    if (content.photos.length >= maxPhotos) {
      setNotice(`Your plan allows up to ${maxPhotos} photos.`);
      return;
    }
    const selectedFiles = Array.from(files).slice(
      0,
      maxPhotos - content.photos.length,
    );
    for (const file of selectedFiles) {
      if (
        !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
          file.type,
        ) ||
        file.size > 5 * 1024 * 1024
      ) {
        setNotice("Use JPG, PNG, WEBP or GIF images up to 5 MB.");
        continue;
      }
      try {
        const form = new FormData();
        form.set("file", file);
        const response = await authFetch("/api/media", {
          method: "POST",
          body: form,
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "Photo upload failed.");
        const photo = result.photo;
        setContent((prev) => ({ ...prev, photos: [...prev.photos, photo] }));
      } catch (e) {
        setNotice(e instanceof Error ? e.message : "Photo upload failed.");
      }
    }
  }
  async function save() {
    setBusy(true);
    setNotice("");
    try {
      const payload = { title, occasion, content };
      let r;
      if (!id) {
        r = await authFetch("/api/experiences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        r = await authFetch(`/api/experiences/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save.");
      if (!id) {
        setId(d.experience.id);
        router.replace(`/create?id=${d.experience.id}`);
      }
      setNotice("Draft saved successfully.");
      return d.experience?.id || id;
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not save draft.");
      return "";
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    const saved = await save();
    if (!saved) return;
    setBusy(true);
    try {
      const r = await authFetch(`/api/experiences/${saved}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expiryDays }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not publish.");
      setPublished(d.url);
      setNotice("Your experience is live!");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not publish.");
    } finally {
      setBusy(false);
    }
  }
  async function generate() {
    if (!aiPrompt.trim()) return;
    setAiBusy(true);
    setNotice("");
    try {
      const r = await authFetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          occasion,
          language: content.language,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setContent((p) => ({ ...p, ...d.content }));
      setNotice("Your first draft is ready. Edit it until it sounds like you.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "AI generation failed.");
    } finally {
      setAiBusy(false);
    }
  }
  if (loading)
    return (
      <div className="loading-screen">
        <LoaderCircle className="spin" /> Opening your draft…
      </div>
    );
  if (preview)
    return (
      <div className="preview-full">
        <button
          className="button button-secondary preview-back"
          onClick={() => setPreview(false)}
        >
          <ArrowLeft size={15} /> Back to editor
        </button>
        <RecipientExperience
          title={title}
          occasion={occasion}
          content={content}
        />
      </div>
    );
  return (
    <main className="creator-page">
      <header className="creator-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>
        <Link href="/dashboard" className="back-link">
          <ArrowLeft size={15} /> Dashboard
        </Link>
        <div className="creator-actions">
          <button
            className="button button-secondary"
            onClick={() => setPreview(true)}
          >
            <Eye size={15} /> Preview
          </button>
          <button
            className="button button-primary"
            onClick={save}
            disabled={busy || !!published}
          >
            <Save size={15} /> Save draft
          </button>
        </div>
      </header>
      <div className="creator-layout">
        <section className="editor-panel">
          <div className="eyebrow">THE LITTLE DETAILS</div>
          <h1>
            Make it <em>mean something.</em>
          </h1>
          <p className="editor-intro">
            This is your space. Add the words, photos, and surprises only you
            could create.
          </p>
          <div className="editor-section">
            <label>What are we celebrating?</label>
            <div className="occasion-select">
              {OCCASIONS.map((o) => (
                <button
                  key={o}
                  className={occasion === o ? "selected" : ""}
                  onClick={() => {
                    setOccasion(o);
                    patch("theme", themes[o]);
                  }}
                >
                  {labels[o]}
                </button>
              ))}
            </div>
          </div>
          <div className="editor-section">
            <label htmlFor="title">Give this moment a name</label>
            <input
              id="title"
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="editor-grid">
            <div className="editor-section">
              <label htmlFor="from">From</label>
              <input
                id="from"
                value={content.from}
                onChange={(e) => patch("from", e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="editor-section">
              <label htmlFor="to">To</label>
              <input
                id="to"
                value={content.to}
                onChange={(e) => patch("to", e.target.value)}
                maxLength={80}
              />
            </div>
          </div>
          <div className="editor-section">
            <label htmlFor="opening">The first thing they'll see</label>
            <input
              id="opening"
              value={content.opening}
              onChange={(e) => patch("opening", e.target.value)}
              maxLength={120}
            />
          </div>
          <div className="editor-section">
            <label>Writing language</label>
            <div className="occasion-select">
              <button
                className={content.language === "en" ? "selected" : ""}
                onClick={() => patch("language", "en")}
              >
                English
              </button>
              <button
                className={content.language === "am" ? "selected" : ""}
                onClick={() => patch("language", "am")}
              >
                አማርኛ
              </button>
            </div>
          </div>
          <div className="editor-section">
            <label htmlFor="message">Your message</label>
            <textarea
              id="message"
              rows={6}
              value={content.message}
              onChange={(e) => patch("message", e.target.value)}
              maxLength={3000}
            />
            <small>Amharic and English are both welcome.</small>
          </div>
          <div className="ai-assist">
            <div className="ai-heading">
              <Sparkles size={17} />
              <b>Help me find the words</b>
              <span>AI</span>
            </div>
            <textarea
              rows={3}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Tell us what happened, how you feel, and what you want them to know…"
            />
            <button
              className="button button-secondary"
              onClick={generate}
              disabled={aiBusy || !aiPrompt.trim()}
            >
              {aiBusy ? "Writing…" : "Draft my message"} <Sparkles size={15} />
            </button>
          </div>
          <div className="editor-section">
            <div className="label-line">
              <label>Your memories</label>
              <span>
                {content.photos.length}/{maxPhotos} photos
              </span>
            </div>
            {isPremium ? (
              <label className="upload-zone">
                <ImagePlus size={23} />
                <b>Add your photos</b>
                <span>
                  JPG, PNG, WEBP or GIF · Up to 5 MB each · Maximum 12 photos
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  hidden
                  onChange={(e) => upload(e.target.files)}
                />
              </label>
            ) : (
              <div className="premium-upload-lock">
                <ImagePlus size={22} />
                <b>Photo memories are a Premium feature</b>
                <span>
                  Free experiences remain fully interactive with animated
                  effects, reveals, and messages.
                </span>
                <Link href="/upgrade">Explore Premium</Link>
              </div>
            )}
            {!!content.photos.length && (
              <div className="photo-editor">
                {content.photos.map((photo) => (
                  <div className="photo-edit" key={photo.id}>
                    <img src={photo.url} alt={photo.alt} />
                    <div>
                      <input
                        aria-label="Photo caption"
                        value={photo.caption}
                        onChange={(e) =>
                          patch(
                            "photos",
                            content.photos.map((p) =>
                              p.id === photo.id
                                ? { ...p, caption: e.target.value }
                                : p,
                            ),
                          )
                        }
                      />
                      <small>Caption</small>
                    </div>
                    <button
                      aria-label="Remove photo"
                      onClick={() => {
                        patch(
                          "photos",
                          content.photos.filter((p) => p.id !== photo.id),
                        );
                        void authFetch("/api/media", {
                          method: "DELETE",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ path: photo.path }),
                        }).catch(() => {});
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="editor-section">
            <label htmlFor="reveal">A hidden surprise</label>
            <textarea
              id="reveal"
              rows={3}
              value={content.reveal}
              onChange={(e) => patch("reveal", e.target.value)}
              maxLength={1200}
            />
            <small>
              They'll tap to reveal this after opening your message.
            </small>
          </div>
          <div className="editor-section">
            <label htmlFor="closing">The final words</label>
            <input
              id="closing"
              value={content.closing}
              onChange={(e) => patch("closing", e.target.value)}
              maxLength={240}
            />
          </div>
          <div className="editor-section">
            <label>Choose a visual mood</label>
            <div className="theme-options">
              {(["midnight", "sunshine", "rose", "forest"] as const).map(
                (t) => (
                  <button
                    key={t}
                    className={`theme-choice theme-${t} ${content.theme === t ? "active" : ""}`}
                    onClick={() => patch("theme", t)}
                  >
                    <span>{t}</span>
                    {content.theme === t && <Check size={16} />}
                  </button>
                ),
              )}
            </div>
          </div>
          <div className="editor-section">
            <label htmlFor="music">Background audio URL</label>
            <input
              id="music"
              type="url"
              value={content.effects.musicUrl || ""}
              disabled={!isPremium}
              placeholder={isPremium ? "https://…" : "Premium feature"}
              onChange={(e) =>
                patch("effects", {
                  ...content.effects,
                  musicUrl: e.target.value || undefined,
                })
              }
            />
            <small>
              {isPremium
                ? "Use an audio URL you have permission to share."
                : "Upgrade to Premium to add background audio."}
            </small>
          </div>
          <div className="editor-section expiry-policy">
            <label>Publishing duration</label>
            <p>
              {isPremium
                ? "Premium experiences stay available for up to 30 days."
                : "Free experiences stay available for up to 7 days."}{" "}
              Expired experiences are unpublished and their uploaded media is
              deleted.
            </p>
          </div>
          <div className="editor-section">
            <label>Little details</label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={content.effects.floatingPhotos}
                onChange={(e) =>
                  patch("effects", {
                    ...content.effects,
                    floatingPhotos: e.target.checked,
                  })
                }
              />{" "}
              Floating photo animation
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={content.effects.confetti}
                onChange={(e) =>
                  patch("effects", {
                    ...content.effects,
                    confetti: e.target.checked,
                  })
                }
              />{" "}
              Celebration particles
            </label>
          </div>
          <div className="publish-box">
            <div>
              <b>Ready to share your little world?</b>
              <p>Free experiences stay available for up to 7 days.</p>
            </div>
            <button
              className="button button-primary"
              onClick={publish}
              disabled={busy || !!published}
            >
              <Send size={15} />
              {busy ? "Working…" : "Publish experience"}
            </button>
          </div>
          {notice && <p className="notice-text">{notice}</p>}
          {published && (
            <div className="published-link">
              <Check size={17} />
              <div>
                <b>Published successfully</b>
                <a href={published} target="_blank" rel="noreferrer">
                  {published}
                </a>
              </div>
              <button onClick={() => navigator.clipboard.writeText(published)}>
                <Copy size={16} /> Copy link
              </button>
            </div>
          )}
        </section>
        <aside className="preview-panel">
          <div className="eyebrow">A LITTLE PREVIEW</div>
          <div className={`mini-experience theme-${content.theme}`}>
            <div className="mini-stars">✦ ✧ ✦</div>
            <div className="mini-envelope">♡</div>
            <div className="mini-kicker">A LITTLE SOMETHING FOR YOU</div>
            <h2>{content.opening}</h2>
            <div className="mini-rule" />
            <p>
              {content.message.slice(0, 150)}
              {content.message.length > 150 ? "…" : ""}
            </p>
            <div className="mini-photos">
              {content.photos.slice(0, 3).map((p) => (
                <img key={p.id} src={p.url} alt="" />
              ))}
            </div>
            <div className="mini-reveal">✧ A little surprise awaits ✧</div>
            <div className="mini-sign">
              WITH LOVE, {content.from.toUpperCase()}
            </div>
            <small>MADE WITH LOVE ON YELEBE</small>
          </div>
          <p className="preview-hint">
            Your recipient experience is interactive — preview it to explore.
          </p>
          <button
            className="button button-secondary full"
            onClick={() => setPreview(true)}
          >
            <Eye size={15} /> Open full preview
          </button>
        </aside>
      </div>
    </main>
  );
}
