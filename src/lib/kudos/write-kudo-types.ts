import type { KudoDraftField } from "./validate-kudo-draft";

export type SunnerOption = { id: string; name: string; avatarUrl: string | null; department: string | null };

export type UploadKudoImageResult =
  | { ok: true; path: string; previewUrl: string }
  | { ok: false; reason: "type" | "size" | "failed" };

export type CreateKudoResult =
  | { ok: true; id: string }
  | { ok: false; reason: "invalid"; invalid: KudoDraftField[] }
  | { ok: false; reason: "failed" };
