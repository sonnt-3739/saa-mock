export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 3;
export const ZOOM_STEP = 0.1;

const FONT_MIN = 7;
const FONT_MAX = 12;

export function nameFontSize(count: number, min: number, max: number): number {
  if (max <= min) return FONT_MIN;
  const ratio = Math.min(1, Math.max(0, (count - min) / (max - min)));
  return Math.round((FONT_MIN + (FONT_MAX - FONT_MIN) * ratio) * 10) / 10;
}

export function clampZoom(zoom: number): number {
  return Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom)) * 100) / 100;
}

export function foldText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

export function matchesSunnerQuery(name: string, query: string): boolean {
  const needle = foldText(query.trim());
  return needle !== "" && foldText(name).includes(needle);
}

const RECEIPT_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h12",
});

export function formatReceiptTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const part = Object.fromEntries(RECEIPT_TIME.formatToParts(date).map((p) => [p.type, p.value]));
  return `${part.hour}:${part.minute}${part.dayPeriod}`;
}

export type NamePosition = { left: number; top: number };

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function unit(seed: number): number {
  return ((Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0) % 10000) / 10000;
}

const X_RANGE = [4, 96] as const;
const Y_RANGE = [8, 96] as const;

function isReserved(left: number, top: number): boolean {
  const search = left < 24 && top < 16;
  const total = left > 32 && left < 68 && top < 16;
  const ticker = left < 46 && top > 84;
  return search || total || ticker;
}

export function computeNamePositions(ids: string[]): Map<string, NamePosition> {
  const result = new Map<string, NamePosition>();
  if (ids.length === 0) return result;

  const width = X_RANGE[1] - X_RANGE[0];
  const height = Y_RANGE[1] - Y_RANGE[0];
  let cols = Math.max(1, Math.ceil(Math.sqrt((ids.length * width * 1157) / (height * 548))));
  let cells: { x0: number; y0: number; w: number; h: number }[] = [];
  for (;;) {
    const rows = Math.max(1, Math.ceil((cols * height * 548) / (width * 1157)));
    const w = width / cols;
    const h = height / rows;
    cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = X_RANGE[0] + c * w;
        const y0 = Y_RANGE[0] + r * h;
        if (!isReserved(x0 + w / 2, y0 + h / 2)) cells.push({ x0, y0, w, h });
      }
    }
    if (cells.length >= ids.length) break;
    cols += 1;
  }

  const ordered = [...ids].sort((a, b) => hash(a) - hash(b) || (a < b ? -1 : 1));
  const cellOrder = cells
    .map((cell, index) => ({ cell, key: hash(`cell-${index}`) }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.cell);

  ordered.forEach((id, index) => {
    const { x0, y0, w, h } = cellOrder[index];
    const seed = hash(id);
    let left = x0 + w * (0.15 + 0.7 * unit(seed));
    let top = y0 + h * (0.15 + 0.7 * unit(seed + 101));
    for (let attempt = 1; isReserved(left, top) && attempt < 6; attempt++) {
      left = x0 + w * (0.15 + 0.7 * unit(seed + attempt * 977));
      top = y0 + h * (0.15 + 0.7 * unit(seed + attempt * 1301));
    }
    result.set(id, {
      left: Math.round(left * 100) / 100,
      top: Math.round(top * 100) / 100,
    });
  });
  return result;
}
