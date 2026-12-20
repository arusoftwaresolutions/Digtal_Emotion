import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { experienceSchema } from "@/lib/validation";
import { activePlan, validateMediaOwnership } from "@/lib/experience-policy";

export const runtime = "nodejs";

type ExperienceRouteContext = {
  params: Promise<{ id: string }>;
};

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

function getValidOwnedPaths(paths: string[], userId: string): string[] {
  const prefix = `${userId}/`;

  return [...new Set(paths)].filter((path) => {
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
  });
}

async function removeUnreferencedMedia(
  userId: string,
  experienceId: string,
  candidatePaths: string[],
) {
  const paths = getValidOwnedPaths(candidatePaths, userId);

  if (paths.length === 0) {
    return { cleanupPending: false };
  }

  const db = supabaseAdmin();

  const { data: otherExperiences, error } = await db
    .from("experiences")
    .select("content")
    .eq("owner_id", userId)
    .neq("id", experienceId);

  if (error) {
    return { cleanupPending: true };
  }

  const pathsStillUsed = new Set(
    (otherExperiences || []).flatMap((experience) =>
      getPhotoPaths(experience.content),
    ),
  );

  const pathsToRemove = paths.filter((path) => !pathsStillUsed.has(path));

  if (pathsToRemove.length === 0) {
    return { cleanupPending: false };
  }

  const { error: storageError } = await db.storage
    .from("experience-media")
    .remove(pathsToRemove);

  return { cleanupPending: !!storageError };
}

export async function PATCH(
  req: NextRequest,
  { params }: ExperienceRouteContext,
) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Invalid experience ID." },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = experienceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid experience content.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    validateMediaOwnership(
      parsed.data.content,
      user.id,
      activePlan(user.profile),
    );

    const db = supabaseAdmin();

    const { data: existing, error: readError } = await db
      .from("experiences")
      .select("id, content")
      .eq("id", id)
      .eq("owner_id", user.id)
      .eq("status", "draft")
      .maybeSingle();

    if (readError) throw readError;

    if (!existing) {
      return NextResponse.json(
        { error: "Draft not found or cannot be edited." },
        { status: 404 },
      );
    }

    const oldPaths = getValidOwnedPaths(
      getPhotoPaths(existing.content),
      user.id,
    );

    const newPaths = new Set(
      getValidOwnedPaths(getPhotoPaths(parsed.data.content), user.id),
    );

    const removedPaths = oldPaths.filter((path) => !newPaths.has(path));

    const { data, error } = await db
      .from("experiences")
      .update({
        title: parsed.data.title,
        occasion: parsed.data.occasion,
        content: parsed.data.content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("owner_id", user.id)
      .eq("status", "draft")
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Draft not found or cannot be edited." },
        { status: 404 },
      );
    }

    const cleanup = await removeUnreferencedMedia(user.id, id, removedPaths);

    return NextResponse.json({
      ok: true,
      mediaCleanupPending: cleanup.cleanupPending,
    });
  } catch (error) {
    return jsonError(error, "Save failed.");
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: ExperienceRouteContext,
) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Invalid experience ID." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: existing, error: readError } = await db
      .from("experiences")
      .select("id, content")
      .eq("id", id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (readError) throw readError;

    if (!existing) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    const experiencePaths = getValidOwnedPaths(
      getPhotoPaths(existing.content),
      user.id,
    );

    const { data: deleted, error: deleteError } = await db
      .from("experiences")
      .delete()
      .eq("id", id)
      .eq("owner_id", user.id)
      .select("id")
      .maybeSingle();

    if (deleteError) throw deleteError;

    if (!deleted) {
      return NextResponse.json(
        { error: "Experience could not be deleted." },
        { status: 404 },
      );
    }

    const cleanup = await removeUnreferencedMedia(user.id, id, experiencePaths);

    return NextResponse.json({
      ok: true,
      mediaCleanupPending: cleanup.cleanupPending,
    });
  } catch (error) {
    return jsonError(error, "Delete failed.");
  }
}
