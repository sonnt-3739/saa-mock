"use server";

import { randomUUID } from "node:crypto";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";
import { detectKudoImageType, KUDO_IMAGE_MAX_BYTES } from "@/lib/kudos/detect-kudo-image-type";
import { KUDO_IMAGE_BUCKET } from "@/lib/kudos/sign-kudo-image-urls";
import { kudoContentPlainText, kudoMentionIds, resolveKudoMentions } from "@/lib/kudos/kudo-rich-content";
import { isKudoImagePath, KUDO_MAX_IMAGES, validateKudoDraft, type KudoDraft } from "@/lib/kudos/validate-kudo-draft";
import type { CreateKudoResult, SunnerOption, UploadKudoImageResult } from "@/lib/kudos/write-kudo-types";

const SEARCH_LIMIT = 10;
const PREVIEW_TTL_SECONDS = 60 * 60;

async function signedInClient() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getClaims();
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
  return { supabase, userId };
}

export async function searchSunners(query: string): Promise<SunnerOption[]> {
  if (typeof query !== "string") return [];
  const needle = query.trim().slice(0, 100);
  if (!needle) return [];
  const { supabase, userId } = await signedInClient();
  if (!userId) return [];
  const { data, error } = await supabase.rpc("search_sunners", { p_query: needle, p_limit: SEARCH_LIMIT });
  if (error || !Array.isArray(data)) return [];
  return data.map((row: { id: string; full_name: string; avatar_url: string | null; department: string | null }) => ({
    id: row.id,
    name: row.full_name,
    avatarUrl: row.avatar_url,
    department: row.department,
  }));
}

export async function uploadKudoImage(formData: FormData): Promise<UploadKudoImageResult> {
  const file = formData instanceof FormData ? formData.get("file") : null;
  if (!(file instanceof File)) return { ok: false, reason: "type" };
  if (file.size > KUDO_IMAGE_MAX_BYTES) return { ok: false, reason: "size" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectKudoImageType(bytes);
  if (!type) return { ok: false, reason: "type" };

  const { supabase, userId } = await signedInClient();
  if (!userId) return { ok: false, reason: "failed" };
  const path = `${randomUUID()}.${type.extension}`;
  const bucket = supabase.storage.from(KUDO_IMAGE_BUCKET);
  const upload = await bucket.upload(path, bytes, { contentType: type.contentType, upsert: false });
  if (upload.error) return { ok: false, reason: "failed" };
  const signed = await bucket.createSignedUrl(path, PREVIEW_TTL_SECONDS);
  if (signed.error || !signed.data) return { ok: false, reason: "failed" };
  return { ok: true, path, previewUrl: signed.data.signedUrl };
}

export async function discardKudoImages(paths: string[]): Promise<void> {
  if (!Array.isArray(paths) || paths.length === 0 || paths.length > KUDO_MAX_IMAGES || !paths.every(isKudoImagePath)) return;
  const { supabase, userId } = await signedInClient();
  if (!userId) return;
  await supabase.storage.from(KUDO_IMAGE_BUCKET).remove(paths);
}

export async function createKudo(draft: KudoDraft): Promise<CreateKudoResult> {
  const { supabase, userId } = await signedInClient();
  if (!userId) return { ok: false, reason: "failed" };
  const result = validateKudoDraft(draft);
  if (!result.ok) return { ok: false, reason: "invalid", invalid: result.invalid };
  const v = result.value;

  const mentionIds = kudoMentionIds(v.content);
  const names = new Map<string, string>();
  if (mentionIds.length > 0) {
    const { data } = await supabase.from("profiles").select("id,full_name").in("id", mentionIds);
    for (const row of data ?? []) names.set(row.id as string, row.full_name as string);
  }
  const content = resolveKudoMentions(v.content, names);

  const { data, error } = await supabase.rpc("create_kudo", {
    p_receiver_id: v.receiverId,
    p_title: v.title,
    p_content: kudoContentPlainText(content).trim(),
    p_content_json: content,
    p_hashtag_labels: v.hashtagLabels,
    p_image_paths: v.imagePaths,
    p_is_anonymous: v.isAnonymous,
    p_anonymous_name: v.anonymousName,
  });
  if (error || typeof data !== "string") return { ok: false, reason: "failed" };
  return { ok: true, id: data };
}
