"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authFetch } from "@/lib/supabase/client";
import {
  DEFAULT_CONTENT,
  type ExperienceContent,
  type ExperienceDesignId,
  type ExperienceLanguage,
  type FeelingMessage,
  type Occasion,
  OCCASIONS,
} from "@/lib/types";
import RecipientExperience from "./RecipientExperience";
import ExperienceSelector from "./ExperienceSelector";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Eye,
  Save,
  Send,
  Trash2,
  Copy,
  LoaderCircle,
  Sparkles,
  Check,
  LockKeyhole,
  Heart,
  Palette,
} from "lucide-react";

const labels: Record<Occasion, string> = {
  birthday: "Birthday",
  love: "Love",
  friendship: "Friendship",
  apology: "Apology",
  congratulations: "Congratulations",
  graduation: "Graduation",
  appreciation: "Appreciation",
  proposal: "Proposal",
  memory: "Memories",
  other: "Something special",
};

const occasionGuidance: Record<
  Occasion,
  {
    heading: string;
    description: string;
    messagePlaceholder: string;
    aiPlaceholder: string;
  }
> = {
  birthday: {
    heading: "Celebrate their special day",
    description:
      "Create a personal birthday mini-website that makes them feel celebrated, remembered, and appreciated.",
    messagePlaceholder:
      "Share your birthday wishes, favorite memories, and everything you want them to feel on their special day...",
    aiPlaceholder:
      "Tell us about the person, what makes them special, and the birthday feeling you want to create...",
  },
  love: {
    heading: "Express what is in your heart",
    description:
      "Build a personal experience that communicates your feelings through meaningful words and a memorable reveal.",
    messagePlaceholder:
      "Write what this person means to you, what you admire about them, and what you want them to understand...",
    aiPlaceholder:
      "Describe your feelings, your relationship, and what you have always wanted to tell them...",
  },
  friendship: {
    heading: "Celebrate your friendship",
    description:
      "Create a meaningful experience around your friendship, shared memories, laughter, and appreciation.",
    messagePlaceholder:
      "Write about your friendship, unforgettable moments, inside jokes, and why you value this person...",
    aiPlaceholder:
      "Tell us about your friendship, your favorite memories, and what makes this person a special friend...",
  },
  apology: {
    heading: "Make your apology meaningful",
    description:
      "Create a thoughtful experience that communicates sincerity, responsibility, and your wish to make things right.",
    messagePlaceholder:
      "Express what happened, acknowledge their feelings, and explain what you genuinely want them to understand...",
    aiPlaceholder:
      "Explain what happened, what you regret, and what you want to communicate sincerely...",
  },
  congratulations: {
    heading: "Celebrate their achievement",
    description:
      "Build an experience that recognizes their success and reminds them how proud you are.",
    messagePlaceholder:
      "Tell them why their achievement matters, how proud you are, and what you wish for their future...",
    aiPlaceholder:
      "Describe their achievement, your connection to them, and why you are proud of them...",
  },
  graduation: {
    heading: "Celebrate a new chapter",
    description:
      "Create a graduation experience that recognizes their hard work, celebrates their journey, and looks ahead to what comes next.",
    messagePlaceholder:
      "Write about their journey, the challenges they overcame, their achievement, and your wishes for their future...",
    aiPlaceholder:
      "Tell us about the graduate, their journey, what they accomplished, and the future you wish for them...",
  },
  appreciation: {
    heading: "Let them know they matter",
    description:
      "Create a personal experience that communicates genuine gratitude for someone's presence, kindness, and impact.",
    messagePlaceholder:
      "Tell them what you appreciate, the difference they have made, and why you are grateful to have them in your life...",
    aiPlaceholder:
      "Describe what this person has done, what you appreciate about them, and why you want to thank them...",
  },
  proposal: {
    heading: "Create a moment they will remember",
    description:
      "Build a personal and meaningful experience that leads to your special question and gives the moment room to unfold.",
    messagePlaceholder:
      "Write about your feelings, what this person means to you, and why you want to take this step together...",
    aiPlaceholder:
      "Describe your relationship, your feelings, and the kind of meaningful proposal moment you want to create...",
  },
  memory: {
    heading: "Bring meaningful memories together",
    description:
      "Create a personal journey through moments, stories, and memories that deserve to be remembered.",
    messagePlaceholder:
      "Share the memories, experiences, and little moments that you never want to forget...",
    aiPlaceholder:
      "Describe the memories you share, the moments that matter, and the feeling you want to bring back...",
  },
  other: {
    heading: "Create something meaningful",
    description:
      "Build a personal mini-website around your own idea, feelings, and the message you want someone to experience.",
    messagePlaceholder: "Write anything you want this person to know...",
    aiPlaceholder:
      "Describe your idea, the person receiving it, and what you want them to experience...",
  },
};

const visualMoods: Record<
  ExperienceContent["theme"],
  { name: string; description: string }
> = {
  rose: {
    name: "Romantic and warm",
    description:
      "Soft romantic colors and an intimate atmosphere for heartfelt moments.",
  },
  sunshine: {
    name: "Bright and joyful",
    description:
      "Warm, uplifting colors and an energetic atmosphere for happy occasions.",
  },
  forest: {
    name: "Natural and nostalgic",
    description:
      "Earthy colors and a calm atmosphere for meaningful stories and memories.",
  },
  midnight: {
    name: "Cinematic and mysterious",
    description:
      "A deep, starry atmosphere for emotional messages and memorable reveals.",
  },
};

const themeOptions: {
  id: ExperienceContent["theme"];
  name: string;
  description: string;
  color: string;
}[] = [
  {
    id: "rose",
    name: "Rose",
    description: "Warm and romantic",
    color: "#bd7895",
  },
  {
    id: "sunshine",
    name: "Sunshine",
    description: "Bright and joyful",
    color: "#d99b50",
  },
  {
    id: "forest",
    name: "Forest",
    description: "Natural and calm",
    color: "#66866d",
  },
  {
    id: "midnight",
    name: "Midnight",
    description: "Deep and cinematic",
    color: "#66618f",
  },
];

export default function Creator() {
  const params = useSearchParams();
  const router = useRouter();

  const existingId = params.get("id");
  const occasionParam = params.get("occasion");

  const validOccasion =
    occasionParam && OCCASIONS.includes(occasionParam as Occasion)
      ? (occasionParam as Occasion)
      : null;

  const initialOccasion = validOccasion || "birthday";

  const [id, setId] = useState(existingId || "");
  const [occasion, setOccasion] = useState<Occasion>(initialOccasion);

  const [occasionChosen, setOccasionChosen] = useState(
    Boolean(existingId || validOccasion),
  );

  const [content, setContent] = useState<ExperienceContent>({
    ...DEFAULT_CONTENT,
    designId: DEFAULT_CONTENT.designId || "design-1",
    effects: { ...DEFAULT_CONTENT.effects },
    photos: [],
  });

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [published, setPublished] = useState("");
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(!!existingId);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [fieldBusy, setFieldBusy] = useState<
    Record<"opening" | "message" | "reveal" | "closing", boolean>
  >({
    opening: false,
    message: false,
    reveal: false,
    closing: false,
  });

  const [captionBusy, setCaptionBusy] = useState<Record<string, boolean>>({});
  const [feelingsBusy, setFeelingsBusy] = useState(false);
  const [feelingBusy, setFeelingBusy] = useState<Record<string, boolean>>({});
  const [feelingPrompts, setFeelingPrompts] = useState<Record<string, string>>(
    {},
  );

  const [maxPhotos, setMaxPhotos] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [expiryDays, setExpiryDays] = useState("7");

  const title =
    `${labels[occasion]} for ${content.to}`.trim().slice(0, 100) ||
    "A little something for you";

  const selectedMood = visualMoods[content.theme];
  const guidance = occasionGuidance[occasion];

  const selectedDesign: ExperienceDesignId = content.designId || "design-1";

  useEffect(() => {
    let live = true;

    void authFetch("/api/account")
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;

        if (d.plan === "premium") {
          setMaxPhotos(12);
          setIsPremium(true);
          setExpiryDays("30");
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

          const savedOccasion = OCCASIONS.includes(item.occasion)
            ? item.occasion
            : "birthday";

          setOccasion(savedOccasion);
          setOccasionChosen(true);

          setContent({
            ...DEFAULT_CONTENT,
            ...item.content,
            designId: item.content?.designId || "design-1",
            effects: {
              ...DEFAULT_CONTENT.effects,
              ...item.content?.effects,
            },
            photos: item.content?.photos || [],
            feelingMessages:
              item.content?.feelingMessages ||
              DEFAULT_CONTENT.feelingMessages ||
              [],
          });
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

  function chooseOccasion(value: Occasion) {
    setOccasion(value);
    setOccasionChosen(true);
    setNotice("");

    setContent((prev) => ({
      ...prev,
      designId: "design-1",
    }));

    if (id) {
      router.replace(`/create?id=${id}&occasion=${value}`);
    } else {
      router.replace(`/create?occasion=${value}`);
    }
  }

  function changeOccasion() {
    if (published) {
      setNotice("A published mini-website cannot change its occasion here.");
      return;
    }

    setOccasionChosen(false);
    setPreview(false);
    setNotice("");

    if (id) {
      router.replace(`/create?id=${id}`);
    } else {
      router.replace("/create");
    }
  }

  function patch<K extends keyof ExperienceContent>(
    key: K,
    value: ExperienceContent[K],
  ) {
    setContent((prev) => ({ ...prev, [key]: value }));
  }

  function chooseDesign(designId: ExperienceDesignId) {
    patch("designId", designId);
    setNotice("");
  }

  async function upload(files: FileList | null) {
    if (!files) return;

    if (!isPremium) {
      setNotice("Personal photo uploads require Premium.");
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

        if (!response.ok) {
          throw new Error(result.error || "Photo upload failed.");
        }

        const photo = result.photo;

        setContent((prev) => ({
          ...prev,
          photos: [...prev.photos, photo],
        }));

        setNotice("Photo added successfully.");
      } catch (e) {
        setNotice(e instanceof Error ? e.message : "Photo upload failed.");
      }
    }
  }

  async function removePhoto(photoId: string) {
    const photo = content.photos.find((p) => p.id === photoId);

    if (!photo) return;

    setContent((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== photoId),
    }));

    try {
      const response = await authFetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: photo.path }),
      });

      if (!response.ok) {
        setNotice(
          "The photo was removed from your draft, but storage cleanup failed.",
        );
      }
    } catch {
      setNotice(
        "The photo was removed from your draft, but storage cleanup failed.",
      );
    }
  }

  async function save() {
    setBusy(true);
    setNotice("");

    try {
      const payload = {
        title,
        occasion,
        content: {
          ...content,
          designId: selectedDesign,
        },
      };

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

      if (!r.ok) {
        throw new Error(d.error || "Could not save.");
      }

      if (!id) {
        setId(d.experience.id);
        router.replace(`/create?id=${d.experience.id}`);
      }

      setNotice("Your changes have been saved.");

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

      if (!r.ok) {
        throw new Error(d.error || "Could not publish.");
      }

      setPublished(d.url);
      setNotice("Your mini-website is now published!");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not publish.");
    } finally {
      setBusy(false);
    }
  }

  async function requestAi(payload: Record<string, unknown>) {
    const response = await authFetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        occasion,
        outputLanguage: content.language,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI generation failed.");
    }

    return data;
  }

  async function generate() {
    if (!isPremium) {
      setNotice("AI message assistance is a Premium feature.");
      return;
    }

    if (!aiPrompt.trim()) {
      setNotice("Describe what you want to express first.");
      return;
    }

    setAiBusy(true);
    setNotice("");

    try {
      const data = await requestAi({
        action: "all",
        prompt: aiPrompt,
      });

      setContent((prev) => ({
        ...prev,
        opening: data.content?.opening || prev.opening,
        message: data.content?.message || prev.message,
        reveal: data.content?.reveal || prev.reveal,
        closing: data.content?.closing || prev.closing,
      }));

      setNotice(
        "Your four message sections are ready. Review and edit them before publishing.",
      );
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "AI generation failed.",
      );
    } finally {
      setAiBusy(false);
    }
  }

  async function generateField(
    field: "opening" | "message" | "reveal" | "closing",
  ) {
    if (!isPremium) {
      setNotice("AI message assistance is a Premium feature.");
      return;
    }

    if (!aiPrompt.trim()) {
      setNotice("Describe what you want to express in the AI prompt first.");
      return;
    }

    setFieldBusy((prev) => ({ ...prev, [field]: true }));
    setNotice("");

    try {
      const data = await requestAi({
        action: "field",
        field,
        prompt: aiPrompt,
        currentContent: content,
      });

      if (!data.value) {
        throw new Error("The AI returned an empty section. Please try again.");
      }

      setContent((prev) => ({
        ...prev,
        [field]: data.value,
      }));

      setNotice(
        `${field[0].toUpperCase()}${field.slice(1)} generated. You can edit it now.`,
      );
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "AI generation failed.",
      );
    } finally {
      setFieldBusy((prev) => ({ ...prev, [field]: false }));
    }
  }

  async function generateFeelings() {
    if (!isPremium) {
      setNotice("AI-assisted creation is a Premium feature.");
      return;
    }
    if (!aiPrompt.trim()) {
      setNotice(
        "Describe the experience in the AI prompt first. The same prompt will guide all six feelings.",
      );
      return;
    }

    setFeelingsBusy(true);
    setNotice("");
    try {
      const current =
        content.feelingMessages || DEFAULT_CONTENT.feelingMessages || [];
      const data = await requestAi({
        action: "feelings",
        prompt: aiPrompt,
        currentContent: { ...content, feelingMessages: current },
      });
      if (
        !Array.isArray(data.feelingMessages) ||
        data.feelingMessages.length !== 6
      ) {
        throw new Error(
          "The AI did not return all six feelings. Please try again.",
        );
      }
      setContent((prev) => {
        const previous =
          prev.feelingMessages || DEFAULT_CONTENT.feelingMessages || [];
        return {
          ...prev,
          feelingMessages: data.feelingMessages.map(
            (item: any, index: number) => ({
              id: previous[index]?.id || `feeling-${index + 1}`,
              emoji: String(item.emoji || previous[index]?.emoji || "✨").slice(
                0,
                8,
              ),
              label: String(
                item.label || previous[index]?.label || `Feeling ${index + 1}`,
              ).slice(0, 32),
              message: String(
                item.message || previous[index]?.message || "",
              ).slice(0, 300),
            }),
          ),
        };
      });
      setNotice(
        "All six feelings were generated for this occasion. Review and edit them before publishing.",
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not generate the feelings.",
      );
    } finally {
      setFeelingsBusy(false);
    }
  }

  async function regenerateFeeling(feeling: FeelingMessage, index: number) {
    if (!isPremium) {
      setNotice("AI-assisted creation is a Premium feature.");
      return;
    }
    const instruction = feelingPrompts[feeling.id]?.trim();
    if (!instruction) {
      setNotice("Write what you want changed for this feeling first.");
      return;
    }

    setFeelingBusy((prev) => ({ ...prev, [feeling.id]: true }));
    setNotice("");
    try {
      const data = await requestAi({
        action: "feeling",
        prompt:
          aiPrompt.trim() || `Create an appropriate ${occasion} experience.`,
        feelingId: feeling.id,
        feelingIndex: index,
        feelingInstruction: instruction,
        currentFeeling: feeling,
        currentContent: content,
      });
      if (
        !data.feeling?.emoji ||
        !data.feeling?.label ||
        !data.feeling?.message
      ) {
        throw new Error(
          "The AI could not create a replacement feeling. Please try again.",
        );
      }
      setContent((prev) => ({
        ...prev,
        feelingMessages: (
          prev.feelingMessages ||
          DEFAULT_CONTENT.feelingMessages ||
          []
        ).map((item) =>
          item.id === feeling.id
            ? {
                ...item,
                emoji: data.feeling.emoji,
                label: data.feeling.label,
                message: data.feeling.message,
              }
            : item,
        ),
      }));
      setFeelingPrompts((prev) => ({ ...prev, [feeling.id]: "" }));
      setNotice(
        `“${data.feeling.label}” was updated. The other five feelings were left unchanged.`,
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not change this feeling.",
      );
    } finally {
      setFeelingBusy((prev) => ({ ...prev, [feeling.id]: false }));
    }
  }

  function fileToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Could not read this photo."));
        }
      };

      reader.onerror = () => reject(new Error("Could not read this photo."));
      reader.readAsDataURL(blob);
    });
  }

  async function generatePhotoCaption(photoId: string) {
    if (!isPremium) {
      setNotice("AI photo captions are a Premium feature.");
      return;
    }

    const photo = content.photos.find((item) => item.id === photoId);

    if (!photo) return;

    setCaptionBusy((prev) => ({ ...prev, [photoId]: true }));
    setNotice("");

    try {
      const imageResponse = await fetch(photo.url);

      if (!imageResponse.ok) {
        throw new Error("Could not load this photo. Try uploading it again.");
      }

      const image = await fileToDataUrl(await imageResponse.blob());

      const languageName =
        content.language === "am"
          ? "Amharic"
          : content.language === "ti"
            ? "Tigrinya"
            : "English";

      const prompt =
        aiPrompt.trim() ||
        `Create a short ${languageName} caption for this photo, suitable for a ${occasion} experience. Describe only what is visible.`;

      const data = await requestAi({
        action: "caption",
        prompt,
        image,
      });

      if (!data.caption) {
        throw new Error("The AI could not create a caption. Please try again.");
      }

      setContent((prev) => ({
        ...prev,
        photos: prev.photos.map((item) =>
          item.id === photoId ? { ...item, caption: data.caption } : item,
        ),
      }));

      setNotice("Photo caption generated. You can edit it before publishing.");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not generate the photo caption.",
      );
    } finally {
      setCaptionBusy((prev) => ({ ...prev, [photoId]: false }));
    }
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle className="spin" />
        Opening your mini-website…
      </div>
    );
  }

  if (!occasionChosen) {
    return (
      <main className="creator-page occasion-page">
        <header className="creator-nav">
          <Link href="/" className="brand">
            yelebe<span>♥</span>
          </Link>

          <Link href="/dashboard" className="back-link">
            <ArrowLeft size={15} />
            Dashboard
          </Link>
        </header>

        <section className="occasion-start">
          <div className="eyebrow">LET'S CREATE SOMETHING MEANINGFUL</div>

          <h1>
            What is this moment <em>about?</em>
          </h1>

          <p className="occasion-intro">
            Every meaningful experience begins with a reason. Choose the
            occasion, and we’ll shape the creative journey around what you want
            to express.
          </p>

          <div className="occasion-grid">
            {OCCASIONS.map((item) => {
              const value = item as Occasion;
              const itemGuidance = occasionGuidance[value];

              return (
                <button
                  key={value}
                  type="button"
                  className="occasion-card"
                  onClick={() => chooseOccasion(value)}
                >
                  <span className="occasion-card-icon">
                    <Heart size={19} />
                  </span>

                  <span className="occasion-card-content">
                    <b>{labels[value]}</b>
                    <small>{itemGuidance.heading}</small>
                  </span>

                  <ArrowRight size={17} className="occasion-card-arrow" />
                </button>
              );
            })}
          </div>

          <p className="occasion-footnote">
            Your choice shapes the storytelling and emotional flow. You’ll
            personalize the words, atmosphere, and details next.
          </p>

          {notice && <p className="notice-text">{notice}</p>}
        </section>
      </main>
    );
  }

  if (preview) {
    return (
      <div className="preview-full">
        <div
          className="preview-toolbar"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            padding: "12px 20px",
            background: "rgba(255, 255, 255, 0.96)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid #e9e3e7",
            boxShadow: "0 3px 14px rgba(30, 20, 30, 0.06)",
          }}
        >
          <button
            type="button"
            className="button button-secondary preview-back"
            onClick={() => setPreview(false)}
            aria-label="Return to the experience editor"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              padding: "11px 18px",
              borderRadius: 30,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={17} />
            Back to editor
          </button>
        </div>

        <RecipientExperience
          title={title}
          occasion={occasion}
          content={{
            ...content,
            designId: selectedDesign,
          }}
          branded={!isPremium}
        />
      </div>
    );
  }

  return (
    <main className="creator-page">
      <header className="creator-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>

        <Link href="/dashboard" className="back-link">
          <ArrowLeft size={15} />
          Dashboard
        </Link>

        <div className="creator-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setPreview(true)}
          >
            <Eye size={15} />
            Preview
          </button>

          <button
            type="button"
            className="button button-primary"
            onClick={() => void save()}
            disabled={busy || !!published}
          >
            <Save size={15} />
            Save changes
          </button>
        </div>
      </header>

      <div className="creator-layout">
        <section className="editor-panel">
          <div className="eyebrow">CREATE YOUR EXPERIENCE</div>

          <h1>
            Make this moment <em>yours.</em>
          </h1>

          <p className="editor-intro">
            Your mini-website is the beginning. Shape its story, personalize its
            content, and create a meaningful experience for someone special.
          </p>

          <div className="editor-section">
            <label>Your occasion</label>

            <div className="selected-experience">
              <Sparkles size={19} />

              <div>
                <b>{labels[occasion]}</b>
                <span>{guidance.description}</span>
                <small>{guidance.heading}</small>
              </div>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={changeOccasion}
              disabled={!!published}
            >
              Change occasion
            </button>
          </div>

          <div className="editor-section experience-selection">
            <label>Choose your experience design</label>

            <p>
              Each design has its own visual composition and storytelling
              direction. Choose the one that best expresses this occasion.
            </p>

            <ExperienceSelector
              occasion={occasion}
              value={content.designId || "design-1"}
              onChange={(designId) => patch("designId", designId)}
            />
          </div>

          <div className="editor-section theme-selection">
            <label>
              <Palette
                size={16}
                style={{ display: "inline", verticalAlign: "middle" }}
              />{" "}
              Choose your color atmosphere
            </label>

            <p>
              This changes the colors and mood of your selected design without
              changing its layout.
            </p>

            <div className="theme-options">
              {themeOptions.map((theme) => {
                const selected = content.theme === theme.id;

                return (
                  <button
                    type="button"
                    key={theme.id}
                    className={`theme-option ${selected ? "selected" : ""}`}
                    onClick={() => patch("theme", theme.id)}
                    aria-pressed={selected}
                  >
                    <span
                      className="theme-color"
                      style={{ background: theme.color }}
                    />

                    <span className="theme-option-text">
                      <b>{theme.name}</b>
                      <small>{theme.description}</small>
                    </span>

                    {selected && <Check size={16} className="theme-check" />}
                  </button>
                );
              })}
            </div>

            <div className="selected-experience">
              <Sparkles size={19} />

              <div>
                <b>{selectedMood.name}</b>
                <span>{selectedMood.description}</span>
              </div>
            </div>
          </div>

          <div className="editor-grid">
            <div className="editor-section">
              <label htmlFor="from">From</label>

              <input
                id="from"
                value={content.from}
                maxLength={80}
                onChange={(e) => patch("from", e.target.value)}
              />
            </div>

            <div className="editor-section">
              <label htmlFor="to">To</label>

              <input
                id="to"
                value={content.to}
                maxLength={80}
                onChange={(e) => patch("to", e.target.value)}
              />
            </div>
          </div>

          <div className="editor-section">
            <label>Message language</label>

            <div className="occasion-select">
              <button
                type="button"
                className={content.language === "en" ? "selected" : ""}
                onClick={() => patch("language", "en")}
              >
                English
              </button>

              <button
                type="button"
                className={content.language === "am" ? "selected" : ""}
                onClick={() => patch("language", "am")}
              >
                አማርኛ
              </button>
              <button
                type="button"
                className={content.language === "ti" ? "selected" : ""}
                onClick={() => patch("language", "ti" as ExperienceLanguage)}
              >
                ትግርኛ
              </button>
            </div>
          </div>

          <div className="editor-section">
            <label htmlFor="opening">Opening message</label>

            <input
              id="opening"
              value={content.opening}
              maxLength={120}
              onChange={(e) => patch("opening", e.target.value)}
            />
            <button
              type="button"
              className="text-button"
              onClick={() => void generateField("opening")}
              disabled={
                !isPremium || !aiPrompt.trim() || fieldBusy.opening || aiBusy
              }
            >
              {fieldBusy.opening ? "Generating..." : "Generate opening with AI"}
            </button>
            <small>
              The words that welcome the recipient into your mini-website.
            </small>
          </div>

          <div className="editor-section">
            <label htmlFor="message">Your personal message</label>

            <textarea
              id="message"
              rows={8}
              value={content.message}
              maxLength={3000}
              onChange={(e) => patch("message", e.target.value)}
              placeholder={guidance.messagePlaceholder}
            />
            <button
              type="button"
              className="text-button"
              onClick={() => void generateField("message")}
              disabled={
                !isPremium || !aiPrompt.trim() || fieldBusy.message || aiBusy
              }
            >
              {fieldBusy.opening ? "Generating..." : "Generate message with AI"}
            </button>
            <small>
              Write from your heart. English, Amharic and Tigrigna are both
              welcome.
            </small>
          </div>

          <div className="editor-section">
            <label htmlFor="reveal">Hidden surprise or reveal</label>

            <textarea
              id="reveal"
              rows={4}
              value={content.reveal}
              maxLength={1000}
              onChange={(e) => patch("reveal", e.target.value)}
              placeholder="Add something special for the recipient to discover..."
            />
            <button
              type="button"
              className="text-button"
              onClick={() => void generateField("reveal")}
              disabled={
                !isPremium || !aiPrompt.trim() || fieldBusy.reveal || aiBusy
              }
            >
              {fieldBusy.opening ? "Generating..." : "Generate reveal with AI"}
            </button>
            <small>
              This message is revealed as part of the recipient's experience.
            </small>
          </div>

          <div className="editor-section">
            <label htmlFor="closing">Final message</label>

            <input
              id="closing"
              value={content.closing}
              maxLength={240}
              onChange={(e) => patch("closing", e.target.value)}
            />
            <button
              type="button"
              className="text-button"
              onClick={() => void generateField("closing")}
              disabled={
                !isPremium || !aiPrompt.trim() || fieldBusy.closing || aiBusy
              }
            >
              {fieldBusy.opening ? "Generating..." : "Generate closing with AI"}
            </button>
            <small>Leave the recipient with a final thought or feeling.</small>
          </div>

          <div className="editor-section">
            <div className="ai-assist">
              <div className="ai-heading">
                <Sparkles size={17} />
                <b>AI writing assistant</b>
                <span>PREMIUM</span>
              </div>

              {isPremium ? (
                <>
                  <p>
                    Describe the person, your feelings, and the experience you
                    want to create. AI can help you find the right words for
                    this occasion.
                  </p>

                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={guidance.aiPlaceholder}
                  />

                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void generate()}
                    disabled={aiBusy || !aiPrompt.trim()}
                  >
                    {aiBusy ? "Writing..." : "Help me write"}
                    {aiBusy ? (
                      <LoaderCircle size={15} className="spin" />
                    ) : (
                      <Sparkles size={15} />
                    )}
                  </button>
                </>
              ) : (
                <div className="premium-feature-prompt">
                  <LockKeyhole size={22} />

                  <b>Get help expressing your feelings.</b>

                  <p>
                    Premium AI helps you write thoughtful, personal messages in
                    your chosen language and for your chosen occasion.
                  </p>

                  <Link href="/upgrade">Explore Premium</Link>
                </div>
              )}
            </div>
          </div>

          {selectedDesign === "design-6" && (
            <div className="editor-section feeling-message-editor">
              <div className="label-line">
                <label>Interactive feelings</label>
                <span>6 occasion-specific reveals</span>
              </div>
              <p>
                One AI request creates all six emojis, titles, and messages
                together using your main prompt and selected occasion. If only
                one feeling needs work, give that feeling its own change
                instruction below; the other five will stay exactly as they are.
              </p>
              <div className="feeling-ai-controls">
                <button
                  type="button"
                  onClick={generateFeelings}
                  disabled={feelingsBusy || !isPremium}
                >
                  {feelingsBusy ? (
                    <LoaderCircle className="spin" size={16} />
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {feelingsBusy
                    ? "Creating all feelings…"
                    : "Generate all six with AI"}
                </button>
                {!aiPrompt.trim() && (
                  <small>
                    First add your description in the AI writing prompt above.
                  </small>
                )}
              </div>
              {(
                content.feelingMessages ||
                DEFAULT_CONTENT.feelingMessages ||
                []
              ).map((feeling, index) => (
                <div className="feeling-edit-row" key={feeling.id}>
                  <input
                    aria-label={`Feeling emoji ${index + 1}`}
                    value={feeling.emoji}
                    maxLength={8}
                    onChange={(e) =>
                      patch(
                        "feelingMessages",
                        (content.feelingMessages || []).map((item) =>
                          item.id === feeling.id
                            ? { ...item, emoji: e.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                  <div>
                    <input
                      aria-label={`Feeling title ${index + 1}`}
                      value={feeling.label}
                      maxLength={32}
                      placeholder="Feeling title"
                      onChange={(e) =>
                        patch(
                          "feelingMessages",
                          (content.feelingMessages || []).map((item) =>
                            item.id === feeling.id
                              ? { ...item, label: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                    <textarea
                      aria-label={`Message for ${feeling.label}`}
                      value={feeling.message}
                      maxLength={300}
                      rows={2}
                      placeholder="Message revealed when tapped…"
                      onChange={(e) =>
                        patch(
                          "feelingMessages",
                          (content.feelingMessages || []).map((item) =>
                            item.id === feeling.id
                              ? { ...item, message: e.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                    <input
                      aria-label={`Change instruction for ${feeling.label}`}
                      value={feelingPrompts[feeling.id] || ""}
                      maxLength={500}
                      placeholder={`What should AI change about ${feeling.label || "this feeling"}?`}
                      onChange={(e) =>
                        setFeelingPrompts((prev) => ({
                          ...prev,
                          [feeling.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="feeling-regenerate-button"
                      onClick={() => regenerateFeeling(feeling, index)}
                      disabled={
                        !isPremium ||
                        !!feelingBusy[feeling.id] ||
                        !feelingPrompts[feeling.id]?.trim()
                      }
                    >
                      {feelingBusy[feeling.id] ? (
                        <LoaderCircle className="spin" size={14} />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      {feelingBusy[feeling.id]
                        ? "Changing this feeling…"
                        : "Change only this feeling with AI"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="editor-section">
            <div className="label-line">
              <label>Personal photos</label>

              <span>
                {isPremium
                  ? `${content.photos.length}/${maxPhotos} photos`
                  : "Premium feature"}
              </span>
            </div>

            {isPremium ? (
              <>
                <label className="upload-zone">
                  <ImagePlus size={25} />

                  <b>Add your personal photos</b>

                  <span>
                    JPG, PNG, WEBP or GIF · Up to 5 MB each · Maximum 12 photos
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    hidden
                    onChange={(e) => {
                      void upload(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>

                <p className="photo-guidance">
                  Your photos can become part of the visual storytelling
                  throughout your mini-website.
                </p>
              </>
            ) : (
              <div className="premium-upload-lock">
                <div className="premium-lock-icon">
                  <LockKeyhole size={23} />
                </div>

                <b>Make your mini-website more personal with photos.</b>

                <span>
                  Premium lets you add personal images and unlock advanced photo
                  presentations, including floating and circulating galleries.
                </span>

                <Link href="/upgrade">
                  Explore Premium <Sparkles size={14} />
                </Link>
              </div>
            )}

            {content.photos.length > 0 && isPremium && (
              <div className="photo-editor">
                {content.photos.map((photo) => (
                  <div className="photo-edit" key={photo.id}>
                    <img src={photo.url} alt={photo.alt} />

                    <div>
                      <input
                        aria-label="Photo caption"
                        value={photo.caption}
                        maxLength={180}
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

                      <small>Photo caption</small>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => void generatePhotoCaption(photo.id)}
                        disabled={
                          !!captionBusy[photo.id] || aiBusy || !isPremium
                        }
                      >
                        {captionBusy[photo.id]
                          ? "Generating caption..."
                          : "Generate caption with AI"}
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => void removePhoto(photo.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="editor-section expiry-policy">
            <label>Publishing duration</label>

            <p>
              {isPremium
                ? "Your Premium mini-website can stay available for up to 30 days."
                : "Your Free mini-website can stay available for up to 7 days."}{" "}
              Your experience will automatically expire after its selected
              duration.
            </p>
          </div>

          <div className="publish-box">
            <div>
              <b>Ready to share your mini-website?</b>

              <p>
                Your personal experience will be published with a unique sharing
                link.
              </p>
            </div>

            <button
              type="button"
              className="button button-primary"
              onClick={() => void publish()}
              disabled={busy || !!published}
            >
              <Send size={15} />
              {busy ? "Working..." : "Publish mini-website"}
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

              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(published)}
              >
                <Copy size={16} />
                Copy link
              </button>
            </div>
          )}
        </section>

        <aside className="preview-panel">
          <div className="eyebrow">YOUR MINI-WEBSITE</div>

          <h2>See the complete experience.</h2>

          <p>
            Preview the actual recipient experience, including its opening,
            personal message, visual atmosphere, hidden reveal, and ending.
          </p>

          <div className="preview-information">
            <div>
              <Sparkles size={18} />
              <span>{labels[occasion]}</span>
            </div>

            <div>
              <Heart size={18} />
              <span>Your personalized story and messages</span>
            </div>

            <div>
              <ImagePlus size={18} />
              <span>
                {isPremium
                  ? "Your personal photos"
                  : "Yelebe-branded image placeholders"}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="button button-secondary full"
            onClick={() => setPreview(true)}
          >
            <Eye size={16} />
            Preview complete mini-website
          </button>
        </aside>
      </div>

      {/* MOBILE PREVIEW ACTION */}
      <div className="mobile-preview-action">
        <button
          type="button"
          className="button button-primary"
          onClick={() => setPreview(true)}
          aria-label="Preview your complete mini-website"
        >
          <Eye size={18} />
          Preview mini-website
        </button>
      </div>

      <style jsx>{`
        .theme-selection > label {
          display: block;
          margin-bottom: 8px;
        }

        .theme-selection > p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.7;
          margin: 0 0 14px;
        }

        .theme-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 15px;
        }

        .theme-option {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          padding: 12px;
          border: 1px solid var(--border, #e8e5eb);
          border-radius: 12px;
          background: var(--card, white);
          color: var(--foreground);
          text-align: left;
          cursor: pointer;
          transition:
            border-color 0.2s ease,
            background 0.2s ease;
        }

        .theme-option:hover {
          border-color: var(--accent, #b76e91);
        }

        .theme-option.selected {
          border: 2px solid var(--accent, #b76e91);
          padding: 11px;
          background: color-mix(
            in srgb,
            var(--accent, #b76e91) 5%,
            var(--card, white)
          );
        }

        .theme-color {
          flex: 0 0 25px;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          box-shadow: inset 0 0 0 1px #00000012;
        }

        .theme-option-text {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .theme-option-text b {
          font-size: 12px;
        }

        .theme-option-text small {
          color: var(--muted);
          font-size: 10px;
        }

        .theme-check {
          flex-shrink: 0;
          color: var(--accent, #b76e91);
        }

        /* Hidden on desktop; visible on mobile. */
        .mobile-preview-action {
          display: none;
        }

        @media (max-width: 760px) {
          .creator-page:not(.occasion-page) {
            padding-bottom: calc(100px + env(safe-area-inset-bottom));
          }

          .mobile-preview-action {
            display: block;
            position: fixed;
            left: 16px;
            right: 16px;
            bottom: calc(12px + env(safe-area-inset-bottom));
            z-index: 1000;
          }

          .mobile-preview-action button {
            width: 100%;
            min-height: 54px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            border-radius: 16px;
            font-size: 14px;
            font-weight: 700;
            box-shadow: 0 5px 24px rgba(40, 25, 35, 0.2);
          }
        }

        @media (max-width: 420px) {
          .theme-options {
            grid-template-columns: 1fr;
          }
        }

        .feeling-ai-controls {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 12px 0 16px;
        }
        .feeling-ai-controls button,
        .feeling-regenerate-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 0;
          border-radius: 9px;
          padding: 10px 13px;
          background: #34233d;
          color: #fff;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .feeling-ai-controls button:disabled,
        .feeling-regenerate-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .feeling-ai-controls small {
          color: #827984;
          font-size: 11px;
        }
        .feeling-regenerate-button {
          justify-self: start;
          background: #f2eaf3;
          color: #553d5c;
          border: 1px solid #e5d9e8;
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
      `}</style>
    </main>
  );
}
