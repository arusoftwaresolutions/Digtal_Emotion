import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { activePlan } from "@/lib/experience-policy";

export const runtime = "nodejs";

const MEDIA_BUCKET = "experience-media";
const RECEIPTS_BUCKET = "payment-receipts";
const STORAGE_PAGE_SIZE = 100;

type StorageItem = {
  name: string;
  id?: string | null;
};

async function removeUserStorage(
  db: ReturnType<typeof supabaseAdmin>,
  bucket: string,
  userId: string,
) {
  async function removeFolder(folderPath: string): Promise<void> {
    while (true) {
      const { data, error } = await db.storage.from(bucket).list(folderPath, {
        limit: STORAGE_PAGE_SIZE,
        offset: 0,
        sortBy: { column: "name", order: "asc" },
      });

      if (error) throw error;

      const items = (data || []) as StorageItem[];

      if (items.length === 0) break;

      const files: string[] = [];
      const folders: string[] = [];

      for (const item of items) {
        if (!item.name) continue;

        const path = `${folderPath}/${item.name}`;

        if (item.id === null) {
          folders.push(path);
        } else {
          files.push(path);
        }
      }

      // Remove files in batches.
      for (let i = 0; i < files.length; i += STORAGE_PAGE_SIZE) {
        const batch = files.slice(i, i + STORAGE_PAGE_SIZE);

        const { error: removeError } = await db.storage
          .from(bucket)
          .remove(batch);

        if (removeError) throw removeError;
      }

      // Recursively remove nested folders.
      for (const folder of folders) {
        await removeFolder(folder);
      }

      // Prevent an infinite loop if storage returns entries
      // that cannot be identified or removed.
      if (files.length === 0 && folders.length === 0) {
        throw new Error(
          `Unable to identify storage entries in ${bucket}/${folderPath}.`,
        );
      }
    }
  }

  await removeFolder(userId);
}

export async function GET(req: NextRequest) {
  try {
    const u = await requireUser(req);

    return NextResponse.json({
      email: u.email,
      displayName:
        u.profile?.display_name || u.user.user_metadata?.display_name || "",
      plan: activePlan(u.profile),
      premiumUntil: u.profile?.premium_until || null,
      emailVerified: !!u.user.email_confirmed_at,
      premiumStartedAt: u.profile?.premium_started_at || null,
    });
  } catch (error) {
    return jsonError(error, "Unauthorized");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const db = supabaseAdmin();

    // Remove all experience photos belonging to this account.
    await removeUserStorage(db, MEDIA_BUCKET, u.id);

    // Remove all payment receipts belonging to this account.
    await removeUserStorage(db, RECEIPTS_BUCKET, u.id);

    // Delete the authentication account only after storage cleanup.
    const { error } = await db.auth.admin.deleteUser(u.id);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error, "Account deletion failed.");
  }
}
