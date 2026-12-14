import { describe, expect, it, vi } from "vitest";
import { signKudoImageUrls, type KudoImageSigner } from "./sign-kudo-image-urls";

const A = "u1/a.png";
const B = "u1/b.jpg";

function signer(result: Awaited<ReturnType<KudoImageSigner["createSignedUrls"]>>) {
  return { createSignedUrls: vi.fn<KudoImageSigner["createSignedUrls"]>().mockResolvedValue(result) };
}

describe("signKudoImageUrls", () => {
  it("does not call storage when every image is already a public URL", async () => {
    const storage = signer({ data: [], error: null });
    const kudos = [{ images: ["/sun-kudos/kudo-photo.png", "https://cdn.example/x.png"] }];
    expect(await signKudoImageUrls(storage, kudos)).toEqual(kudos);
    expect(storage.createSignedUrls).not.toHaveBeenCalled();
  });

  it("signs storage paths in one batch and keeps the order", async () => {
    const storage = signer({
      data: [
        { path: A, signedUrl: "http://s/a?token=1", error: null },
        { path: B, signedUrl: "http://s/b?token=2", error: null },
      ],
      error: null,
    });
    const out = await signKudoImageUrls(storage, [{ images: [A, "/p.png"] }, { images: [B, A] }]);
    expect(out).toEqual([{ images: ["http://s/a?token=1", "/p.png"] }, { images: ["http://s/b?token=2", "http://s/a?token=1"] }]);
    expect(storage.createSignedUrls).toHaveBeenCalledTimes(1);
    expect(storage.createSignedUrls).toHaveBeenCalledWith([A, B], expect.any(Number));
  });

  it("drops images that could not be signed instead of leaking raw paths", async () => {
    const storage = signer({ data: [{ path: A, signedUrl: "", error: "not found" }], error: null });
    expect(await signKudoImageUrls(storage, [{ images: [A, "/p.png"] }])).toEqual([{ images: ["/p.png"] }]);
  });

  it("drops every storage image when the batch call fails", async () => {
    const storage = signer({ data: null, error: { message: "down" } });
    expect(await signKudoImageUrls(storage, [{ images: [A, B] }])).toEqual([{ images: [] }]);
  });
});
