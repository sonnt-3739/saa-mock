export type KudoBoardFilters = { hashtagId: number | null; departmentId: number | null };

type Params = Record<string, string | string[] | undefined>;

function readId(value: string | string[] | undefined, allowed: readonly number[]): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^[1-9][0-9]{0,4}$/.test(raw)) return null;
  const id = Number(raw);
  return allowed.includes(id) ? id : null;
}

export function parseKudoBoardFilters(
  params: Params,
  valid: { hashtagIds: readonly number[]; departmentIds: readonly number[] },
): KudoBoardFilters {
  return {
    hashtagId: readId(params.hashtag, valid.hashtagIds),
    departmentId: readId(params.department, valid.departmentIds),
  };
}

export function kudoBoardFilterQuery(filters: KudoBoardFilters): string {
  const query = new URLSearchParams();
  if (filters.hashtagId !== null) query.set("hashtag", String(filters.hashtagId));
  if (filters.departmentId !== null) query.set("department", String(filters.departmentId));
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const KUDO_BOARD_PATH = "/sun-kudos";

export function kudoComposeHref(filters: KudoBoardFilters): string {
  const query = kudoBoardFilterQuery(filters);
  return `${KUDO_BOARD_PATH}${query ? `${query}&` : "?"}compose=1`;
}

export function kudoBoardHrefWithoutCompose(search: string): string {
  const params = new URLSearchParams(search);
  params.delete("compose");
  const text = params.toString();
  return text ? `${KUDO_BOARD_PATH}?${text}` : KUDO_BOARD_PATH;
}
