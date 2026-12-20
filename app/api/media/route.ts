import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { activePlan } from "@/lib/experience-policy";

export const runtime = "nodejs";

const BUCKET = "experience-media";
const DEFAULT_MAX_PHOTOS = 12;
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

type AllowedImageType = (typeof ALLOWED_TYPES)[number];

function getExtension(type: AllowedImageType): string {
  const extensions: Record<AllowedImageType, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };

  return extensions[type];
}

function hasValidImageSignature(
  bytes: Uint8Array,
  type: AllowedImageType,
): boolean {
  if (type === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (type === "image/gif") {
    const signature = new TextDecoder().decode(bytes.slice(0, 6));

    return signature === "GIF87a" || signature === "GIF89a";
  }

  if (type === "image/webp") {
    const riff = new TextDecoder().decode(bytes.slice(0, 4));
    const webp = new TextDecoder().decode(bytes.slice(8, 12));

    return bytes.length >= 12 && riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

function getPhotoPaths(content: unknown): string[] {
  if (!content || typeof content !== "object") {
    return [];
  }

  const photos = (content as { photos?: unknown }).photos;

  if (!Array.isArray(photos)) {
    return [];
  }

  return photos.flatMap((photo) => {
    if (!photo || typeof photo !== "object") {
      return [];
    }

    const path = (photo as { path?: unknown }).path;

    return typeof path === "string" ? [path] : [];
  });
}

function isValidOwnedPath(path: string, userId: string): boolean {
  const prefix = `${userId}/`;

  if (
    !path.startsWith(prefix) ||
    path.includes("..") ||
    path.includes("\\") ||
    path.includes("?") ||
    path.includes("#")
  ) {
    return false;
  }

  const filename = path.slice(prefix.length);

  return (
    filename.length > 0 &&
    !filename.includes("/") &&
    /\.(jpg|png|webp|gif)$/i.test(filename)
  );
}

async function countUserPhotos(
  db: ReturnType<typeof supabaseAdmin>,
  userId: string,
): Promise<number> {
  let offset = 0;
  let total = 0;
  const pageSize = 100;

  while (true) {
    const { data, error } = await db.storage.from(BUCKET).list(userId, {
      limit: pageSize,
      offset,
    });

    if (error) throw error;

    const files = (data || []).filter(
      (item) => item.name && !item.id?.startsWith("folder"),
    );

    total += files.length;

    if (!data || data.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return total;
}

/**
 * Check every experience owned by this user before deleting
 * a storage file. This protects both published experiences
 * and drafts that still reference the photo.
 */
async function isPhotoReferenced(
  db: ReturnType<typeof supabaseAdmin>,
  userId: string,
  path: string,
): Promise<boolean> {
  const { data, error } = await db
    .from("experiences")
    .select("content")
    .eq("owner_id", userId);

  if (error) throw error;

  return (data || []).some((experience) =>
    getPhotoPaths(experience.content).includes(path),
  );
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);

    if (activePlan(user.profile) !== "premium") {
      return NextResponse.json(
        {
          error: "Photo uploads are a Premium feature.",
        },
        { status: 403 },
      );
    }

    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type as AllowedImageType)) {
      return NextResponse.json(
        {
          error: "Use JPG, PNG, WEBP or GIF images.",
        },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: settings, error: settingsError } = await db
      .from("platform_settings")
      .select("premium_photo_limit,premium_photo_max_bytes")
      .eq("id", true)
      .maybeSingle();

    if (settingsError) throw settingsError;

    const configuredLimit = Number(
      settings?.premium_photo_limit ?? DEFAULT_MAX_PHOTOS,
    );

    const configuredMaxBytes = Number(
      settings?.premium_photo_max_bytes ?? DEFAULT_MAX_BYTES,
    );

    const photoLimit =
      Number.isInteger(configuredLimit) && configuredLimit >= 0
        ? configuredLimit
        : DEFAULT_MAX_PHOTOS;

    const maxBytes =
      Number.isInteger(configuredMaxBytes) && configuredMaxBytes > 0
        ? configuredMaxBytes
        : DEFAULT_MAX_BYTES;

    if (photoLimit === 0) {
      return NextResponse.json(
        { error: "Photo uploads are currently unavailable." },
        { status: 403 },
      );
    }

    if (file.size === 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `Images must be between 1 byte and ${Math.round(
            maxBytes / (1024 * 1024),
          )} MB.`,
        },
        { status: 400 },
      );
    }

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const imageType = file.type as AllowedImageType;

    if (!hasValidImageSignature(bytes, imageType)) {
      return NextResponse.json(
        {
          error: "The uploaded file is not a valid supported image.",
        },
        { status: 400 },
      );
    }

    const currentCount = await countUserPhotos(db, user.id);

    if (currentCount >= photoLimit) {
      return NextResponse.json(
        {
          error: `You have reached your Premium photo limit of ${photoLimit}.`,
        },
        { status: 409 },
      );
    }

    const extension = getExtension(imageType);
    const path = `${user.id}/${randomUUID()}.${extension}`;

    const { error: uploadError } = await db.storage
      .from(BUCKET)
      .upload(path, buffer, {
        contentType: imageType,
        upsert: false,
        cacheControl: "3600",
      });

    if (uploadError) throw uploadError;

    const { data: signed, error: signedError } = await db.storage
      .from(BUCKET)
      .createSignedUrl(path, 60 * 60 * 24 * 30);

    if (signedError) {
      await db.storage.from(BUCKET).remove([path]);
      throw signedError;
    }

    const originalName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[<>]/g, "")
      .trim()
      .slice(0, 180);

    return NextResponse.json({
      photo: {
        id: randomUUID(),
        path,
        url: signed.signedUrl,
        caption: "A moment worth keeping",
        alt: originalName || "A personal memory",
      },
    });
  } catch (error) {
    return jsonError(error, "Photo upload failed.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser(req);

    const body = await req.json().catch(() => null);
    const path = body?.path;

    if (typeof path !== "string" || !isValidOwnedPath(path, user.id)) {
      return NextResponse.json(
        { error: "Invalid file path." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const referenced = await isPhotoReferenced(db, user.id, path);

    if (referenced) {
      return NextResponse.json({
        ok: true,
        deferred: true,
        message: "Photo removal will be completed after the draft is saved.",
      });
    }

    const { error } = await db.storage.from(BUCKET).remove([path]);

    if (error) throw error;

    return NextResponse.json({
      ok: true,
      deleted: true,
    });
  } catch (error) {
    return jsonError(error, "Photo deletion failed.");
  }
}
