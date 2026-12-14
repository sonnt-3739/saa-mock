export type KudoImageSigner = {
  createSignedUrls(
    paths: string[],
    expiresIn: number,
  ): Promise<{ data: { path: string | null; signedUrl: string | null; error: string | null }[] | null; error: unknown }>;
};

export const KUDO_IMAGE_BUCKET = "kudo-images";
const SIGNED_URL_TTL_SECONDS = 60 * 60;

const isStoragePath = (url: string) => !url.startsWith("/") && !/^https?:\/\//i.test(url);

export async function signKudoImageUrls<T extends { images: string[] }>(storage: KudoImageSigner, kudos: T[]): Promise<T[]> {
  const paths = [...new Set(kudos.flatMap((k) => k.images.filter(isStoragePath)))];
  if (paths.length === 0) return kudos;

  const { data, error } = await storage.createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  const signed = new Map<string, string>();
  if (!error && data) {
    for (const item of data) if (item.path && item.signedUrl && !item.error) signed.set(item.path, item.signedUrl);
  }
  return kudos.map((kudo) => ({
    ...kudo,
    images: kudo.images.flatMap((url) => (isStoragePath(url) ? (signed.has(url) ? [signed.get(url)!] : []) : [url])),
  }));
}
