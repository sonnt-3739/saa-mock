import { describe, expect, it } from "vitest";
import { detectKudoImageType } from "./detect-kudo-image-type";

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => Array.from(text, (c) => c.charCodeAt(0));

describe("detectKudoImageType", () => {
  it("recognises JPEG, PNG and WebP by magic bytes", () => {
    expect(detectKudoImageType(bytes(0xff, 0xd8, 0xff, 0xe0))?.extension).toBe("jpg");
    expect(detectKudoImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0))?.contentType).toBe("image/png");
    expect(detectKudoImageType(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))?.extension).toBe("webp");
  });

  it.each([
    ["GIF", bytes(...ascii("GIF89a"))],
    ["text", bytes(...ascii("not an image"))],
    ["SVG", bytes(...ascii("<svg xmlns"))],
    ["RIFF WAV", bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WAVE"))],
    ["truncated PNG", bytes(0x89, 0x50, 0x4e)],
    ["empty", bytes()],
  ])("rejects %s", (_name, value) => {
    expect(detectKudoImageType(value)).toBeNull();
  });
});
