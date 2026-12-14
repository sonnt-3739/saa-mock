import { kudoContentPlainText, sanitizeKudoContent, type KudoContentDoc } from "./kudo-rich-content";

export const KUDO_TITLE_MAX = 100;
export const KUDO_MESSAGE_MAX = 1000;
export const KUDO_NICKNAME_MAX = 50;
export const KUDO_MAX_HASHTAGS = 5;
export const KUDO_MAX_IMAGES = 5;
export const KUDO_HASHTAG_MIN = 2;
export const KUDO_HASHTAG_MAX = 30;

export type KudoDraft = {
  receiverId: string | null;
  title: string;
  content: unknown;
  hashtagLabels: string[];
  imagePaths: string[];
  isAnonymous: boolean;
  anonymousName: string;
};

export type KudoDraftField = "recipient" | "title" | "message" | "hashtags" | "nickname" | "images";

export type ValidKudoDraft = {
  receiverId: string;
  title: string;
  content: KudoContentDoc;
  plainText: string;
  hashtagLabels: string[];
  imagePaths: string[];
  isAnonymous: boolean;
  anonymousName: string | null;
};

export type KudoDraftValidation =
  | { ok: true; value: ValidKudoDraft }
  | { ok: false; invalid: KudoDraftField[] };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IMAGE_PATH_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
const MAX_RAW_HASHTAGS = 20;
const HASHTAG_PATTERN = /^[\p{L}\p{N}_ -]+$/u;

export function normalizeHashtagLabel(raw: string): string | null {
  const label = raw.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ");
  if (label.length < KUDO_HASHTAG_MIN || label.length > KUDO_HASHTAG_MAX) return null;
  return HASHTAG_PATTERN.test(label) ? label : null;
}

export function isKudoImagePath(path: unknown): path is string {
  return typeof path === "string" && IMAGE_PATH_PATTERN.test(path);
}

export function countKudoMessageCharacters(plainText: string): number {
  return plainText.length;
}

function uniqueLabels(labels: string[]): string[] | null {
  const result: string[] = [];
  for (const raw of labels) {
    const label = typeof raw === "string" ? normalizeHashtagLabel(raw) : null;
    if (!label) return null;
    if (!result.some((l) => l.toLowerCase() === label.toLowerCase())) result.push(label);
  }
  return result;
}

export function validateKudoDraft(input: KudoDraft): KudoDraftValidation {
  const invalid: KudoDraftField[] = [];
  const draft: Partial<KudoDraft> = typeof input === "object" && input !== null ? input : {};

  const receiverId = typeof draft.receiverId === "string" && UUID_PATTERN.test(draft.receiverId) ? draft.receiverId : null;
  if (!receiverId) invalid.push("recipient");

  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  if (!title || title.length > KUDO_TITLE_MAX) invalid.push("title");

  const content = sanitizeKudoContent(draft.content);
  const fullText = content ? kudoContentPlainText(content) : "";
  const plainText = fullText.trim();
  if (!content || !plainText || countKudoMessageCharacters(fullText) > KUDO_MESSAGE_MAX) invalid.push("message");

  const labels =
    Array.isArray(draft.hashtagLabels) && draft.hashtagLabels.length <= MAX_RAW_HASHTAGS ? uniqueLabels(draft.hashtagLabels) : null;
  if (!labels || labels.length < 1 || labels.length > KUDO_MAX_HASHTAGS) invalid.push("hashtags");

  const isAnonymous = draft.isAnonymous === true;
  const anonymousName = typeof draft.anonymousName === "string" ? draft.anonymousName.trim() : "";
  if (isAnonymous && (!anonymousName || anonymousName.length > KUDO_NICKNAME_MAX)) invalid.push("nickname");

  const imagePaths = Array.isArray(draft.imagePaths) ? draft.imagePaths : null;
  const imagesOk =
    imagePaths !== null &&
    imagePaths.length <= KUDO_MAX_IMAGES &&
    new Set(imagePaths).size === imagePaths.length &&
    imagePaths.every(isKudoImagePath);
  if (!imagesOk) invalid.push("images");

  if (invalid.length > 0 || !receiverId || !content || !labels || !imagePaths) return { ok: false, invalid };
  return {
    ok: true,
    value: {
      receiverId,
      title,
      content,
      plainText,
      hashtagLabels: labels,
      imagePaths,
      isAnonymous,
      anonymousName: isAnonymous ? anonymousName : null,
    },
  };
}
