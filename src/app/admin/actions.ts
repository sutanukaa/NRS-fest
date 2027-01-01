"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin, assertSuperAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_MEDIA_FILE_BYTES,
  adminInviteSchema,
  artistCarouselSchema,
  eventSchema,
  sanitizeStorageFileName,
  scrapbookUploadSchema,
  sectionContentSchema,
} from "@/lib/validation/cms";
import type { AdminRole, EventStatus } from "@/types/database";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

async function uploadImageToFestivalStorage(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  file: File
): Promise<{ publicUrl: string; storagePath: string } | { error: string }> {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return { error: "Only JPEG, PNG, WebP, and GIF images are allowed." };
  }

  if (file.size > MAX_MEDIA_FILE_BYTES) {
    return { error: "File size exceeds the 5 MB limit." };
  }

  const cleanName = sanitizeStorageFileName(file.name);
  const storagePath = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from("festival-media")
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("festival-media").getPublicUrl(storagePath);

  const { error: dbError } = await supabase.from("media_assets").insert({
    file_name: cleanName,
    storage_path: storagePath,
    public_url: publicUrl,
    mime_type: file.type,
    size_bytes: file.size,
  });

  if (dbError) {
    await supabase.storage.from("festival-media").remove([storagePath]);
    return { error: dbError.message };
  }

  return { publicUrl, storagePath };
}

export async function createEventAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();

    let resolvedPosterUrl = (formData.get("poster_url") as string | null) ?? "";
    const posterFile = formData.get("poster_file");
    if (posterFile instanceof File && posterFile.size > 0) {
      const uploadResult = await uploadImageToFestivalStorage(supabase, posterFile);
      if ("error" in uploadResult) {
        return { ok: false, error: uploadResult.error };
      }
      resolvedPosterUrl = uploadResult.publicUrl;
    }

    const parsed = eventSchema.safeParse({
      title: formData.get("title"),
      slug: formData.get("slug"),
      description: formData.get("description") ?? "",
      category: formData.get("category"),
      event_date: formData.get("event_date") ?? "",
      venue: formData.get("venue") ?? "",
      poster_url: resolvedPosterUrl,
      registration_url: formData.get("registration_url") ?? "",
      status: formData.get("status") ?? "draft",
    });

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid event data." };
    }

    const { data, error } = await supabase
      .from("events")
      .insert(parsed.data)
      .select("id")
      .single<{ id: string }>();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, error: "An event with this slug already exists." };
      }
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create event.",
    };
  }
}

export async function updateEventAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const parsed = eventSchema.safeParse({
      title: formData.get("title"),
      slug: formData.get("slug"),
      description: formData.get("description") ?? "",
      category: formData.get("category"),
      event_date: formData.get("event_date") ?? "",
      venue: formData.get("venue") ?? "",
      poster_url: formData.get("poster_url") ?? "",
      registration_url: formData.get("registration_url") ?? "",
      status: formData.get("status") ?? "draft",
    });

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid event data." };
    }

    const { error } = await supabase
      .from("events")
      .update(parsed.data)
      .eq("id", id);

    if (error) {
      if (error.code === "23505") {
        return { ok: false, error: "Another event already uses this slug." };
      }
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath(`/admin/events/${id}`);
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update event.",
    };
  }
}

export async function toggleEventStatusAction(
  id: string,
  nextStatus: EventStatus
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const { error } = await supabase
      .from("events")
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update event status.",
    };
  }
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete event.",
    };
  }
}

export async function saveFestivalContentAction(
  sectionKey: string,
  contentJson: string
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const parsed = sectionContentSchema.safeParse({
      section_key: sectionKey,
      content_json: contentJson,
    });

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid section payload." };
    }

    let parsedContent: unknown;
    try {
      parsedContent = JSON.parse(parsed.data.content_json);
    } catch {
      return { ok: false, error: "Content must be valid JSON." };
    }

    if (
      typeof parsedContent !== "object" ||
      parsedContent === null ||
      Array.isArray(parsedContent)
    ) {
      return { ok: false, error: "Content JSON must be a JSON object." };
    }

    const { error } = await supabase
      .from("festival_content")
      .upsert(
        {
          section_key: parsed.data.section_key,
          content: parsedContent,
        },
        { onConflict: "section_key" }
      );

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/pages");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save section content.",
    };
  }
}

export async function uploadMediaAssetAction(
  formData: FormData
): Promise<ActionResult<{ publicUrl: string }>> {
  try {
    const { supabase } = await assertAdmin();

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Please select an image file to upload." };
    }

    const uploadResult = await uploadImageToFestivalStorage(supabase, file);
    if ("error" in uploadResult) {
      return { ok: false, error: uploadResult.error };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    return { ok: true, data: { publicUrl: uploadResult.publicUrl } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to upload media.",
    };
  }
}

export async function uploadToScrapbookAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Please select an image file to upload." };
    }

    const parsed = scrapbookUploadSchema.safeParse({
      title: formData.get("title"),
      caption: formData.get("caption") ?? "",
      category: formData.get("category") ?? "CULTURAL",
      year_group: formData.get("year_group") ?? "2026",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid scrapbook details.",
      };
    }

    const uploadResult = await uploadImageToFestivalStorage(supabase, file);
    if ("error" in uploadResult) {
      return { ok: false, error: uploadResult.error };
    }

    const { data, error } = await supabase
      .from("scrapbook_entries")
      .insert({
        title: parsed.data.title,
        caption: parsed.data.caption,
        category: parsed.data.category,
        year_group: parsed.data.year_group,
        image_url: uploadResult.publicUrl,
        storage_path: uploadResult.storagePath,
        status: "published",
      })
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to publish scrapbook entry.",
    };
  }
}

export async function deleteScrapbookEntryAction(
  id: string,
  storagePath: string | null
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const { error } = await supabase
      .from("scrapbook_entries")
      .delete()
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    if (storagePath) {
      await supabase.storage.from("festival-media").remove([storagePath]);
      await supabase.from("media_assets").delete().eq("storage_path", storagePath);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete scrapbook entry.",
    };
  }
}

export async function deleteMediaAssetAction(
  id: string,
  storagePath: string
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const { error: storageError } = await supabase.storage
      .from("festival-media")
      .remove([storagePath]);

    if (storageError) {
      return { ok: false, error: storageError.message };
    }

    const { error: dbError } = await supabase
      .from("media_assets")
      .delete()
      .eq("id", id);

    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete media asset.",
    };
  }
}

export async function inviteAdminAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await assertSuperAdmin();

    const parsed = adminInviteSchema.safeParse({
      email: formData.get("email"),
      role: formData.get("role") ?? "admin",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid invitation data.",
      };
    }

    // Prevent downgrading an already-active super_admin
    const { data: existingAdmin } = await supabase
      .from("admin_users")
      .select("id, role")
      .eq("email", parsed.data.email)
      .maybeSingle<{ id: string; role: AdminRole }>();

    if (existingAdmin?.role === "super_admin" && parsed.data.role !== "super_admin") {
      return {
        ok: false,
        error: "Cannot downgrade an existing super_admin via invitation.",
      };
    }

    const { error } = await supabase.from("admin_invitations").upsert(
      {
        email: parsed.data.email,
        role: parsed.data.role,
        invited_by: userId,
      },
      { onConflict: "email" }
    );

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/admins");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save invitation.",
    };
  }
}

export async function revokeInvitationAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await assertSuperAdmin();

    const { error } = await supabase
      .from("admin_invitations")
      .delete()
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/admins");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to revoke invitation.",
    };
  }
}

export async function updateAdminRoleAction(
  targetId: string,
  nextRole: AdminRole
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await assertSuperAdmin();

    if (targetId === userId && nextRole !== "super_admin") {
      return {
        ok: false,
        error: "You cannot downgrade your own super_admin role.",
      };
    }

    const { error } = await supabase
      .from("admin_users")
      .update({ role: nextRole })
      .eq("id", targetId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/admins");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update role.",
    };
  }
}

export async function removeAdminAction(targetId: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await assertSuperAdmin();

    if (targetId === userId) {
      return {
        ok: false,
        error: "You cannot remove your own administrator account.",
      };
    }

    const { error } = await supabase
      .from("admin_users")
      .delete()
      .eq("id", targetId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/admins");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to remove administrator.",
    };
  }
}

export async function createCarouselSlideAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();

    let resolvedPosterUrl = (formData.get("poster_url") as string | null) ?? "";
    let storagePath: string | null = null;

    const posterFile = formData.get("poster_file");
    if (posterFile instanceof File && posterFile.size > 0) {
      const uploadResult = await uploadImageToFestivalStorage(supabase, posterFile);
      if ("error" in uploadResult) {
        return { ok: false, error: uploadResult.error };
      }
      resolvedPosterUrl = uploadResult.publicUrl;
      storagePath = uploadResult.storagePath;
    }

    const parsed = artistCarouselSchema.safeParse({
      name: formData.get("name"),
      role: formData.get("role") ?? "",
      day_label: formData.get("day_label") ?? "",
      poster_url: resolvedPosterUrl,
      display_order: formData.get("display_order") ?? 0,
      status: formData.get("status") ?? "published",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid carousel slide data.",
      };
    }

    const { data, error } = await supabase
      .from("artist_carousel")
      .insert({
        ...parsed.data,
        storage_path: storagePath,
      })
      .select("id")
      .single<{ id: string }>();

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to add carousel slide.",
    };
  }
}

export async function updateCarouselSlideAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    let resolvedPosterUrl = (formData.get("poster_url") as string | null) ?? "";
    let newStoragePath: string | undefined;

    const posterFile = formData.get("poster_file");
    if (posterFile instanceof File && posterFile.size > 0) {
      const uploadResult = await uploadImageToFestivalStorage(supabase, posterFile);
      if ("error" in uploadResult) {
        return { ok: false, error: uploadResult.error };
      }
      resolvedPosterUrl = uploadResult.publicUrl;
      newStoragePath = uploadResult.storagePath;
    }

    const parsed = artistCarouselSchema.safeParse({
      name: formData.get("name"),
      role: formData.get("role") ?? "",
      day_label: formData.get("day_label") ?? "",
      poster_url: resolvedPosterUrl,
      display_order: formData.get("display_order") ?? 0,
      status: formData.get("status") ?? "published",
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid carousel slide data.",
      };
    }

    const updatePayload =
      newStoragePath !== undefined
        ? { ...parsed.data, storage_path: newStoragePath }
        : parsed.data;

    const { error } = await supabase
      .from("artist_carousel")
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update carousel slide.",
    };
  }
}

export async function deleteCarouselSlideAction(
  id: string,
  storagePath: string | null
): Promise<ActionResult> {
  try {
    const { supabase } = await assertAdmin();

    const { error } = await supabase
      .from("artist_carousel")
      .delete()
      .eq("id", id);

    if (error) {
      return { ok: false, error: error.message };
    }

    if (storagePath) {
      await supabase.storage.from("festival-media").remove([storagePath]);
      await supabase.from("media_assets").delete().eq("storage_path", storagePath);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/media");
    revalidateTag("festival-public", "max");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete carousel slide.",
    };
  }
}
