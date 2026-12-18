import { z } from "zod";
const photo = z.object({
  id: z.string().min(1).max(80),
  path: z
    .string()
    .regex(/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/)
    .max(500),
  url: z
    .string()
    .url()
    .max(3000)
    .refine((v) => {
      try {
        return new URL(v).hostname.endsWith("supabase.co");
      } catch {
        return false;
      }
    }),
  caption: z.string().max(180),
  alt: z.string().max(180),
});
export const experienceSchema = z.object({
  title: z.string().trim().min(1).max(100),
  occasion: z.enum([
    "birthday",
    "love",
    "friendship",
    "apology",
    "congratulations",
    "memory",
    "other",
  ]),
  content: z.object({
    version: z.literal(1),
    language: z.enum(["en", "am"]),
    from: z.string().max(80),
    to: z.string().max(80),
    message: z.string().max(3000),
    opening: z.string().max(120),
    reveal: z.string().max(1200),
    closing: z.string().max(240),
    theme: z.enum(["midnight", "sunshine", "rose", "forest"]),
    photos: z.array(photo).max(12),
    effects: z.object({
      floatingPhotos: z.boolean(),
      confetti: z.boolean(),
      musicUrl: z
        .string()
        .max(2048)
        .url()
        .refine((v) => v.startsWith("https://"), "Audio URL must use HTTPS.")
        .optional(),
    }),
  }),
});
