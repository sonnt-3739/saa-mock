import { describe, expect, it } from "vitest";
import { getAppShellMessages } from "./app-shell-messages";
import { getHomeMessages } from "./home-messages";
import { getKudosBoardMessages } from "./kudos-board-messages";
import { getPrelaunchMessages } from "./prelaunch-messages";
import { getWriteKudoMessages } from "./write-kudo-messages";

describe.each([
  ["home", getHomeMessages],
  ["app shell", getAppShellMessages],
  ["kudos board", getKudosBoardMessages],
  ["write kudo", getWriteKudoMessages],
  ["prelaunch", getPrelaunchMessages],
] as const)("%s messages", (_name, getMessages) => {
  it("has the same keys and non-empty values in VI and EN", () => {
    const vi = getMessages("vi") as Record<string, unknown>;
    const en = getMessages("en") as Record<string, unknown>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    for (const value of [...Object.values(vi), ...Object.values(en)]) {
      expect(Array.isArray(value) ? value.length > 0 && value.every(Boolean) : Boolean(value)).toBe(true);
    }
  });
});

describe("home messages content", () => {
  it("keeps paragraph counts equal across locales", () => {
    const vi = getHomeMessages("vi");
    const en = getHomeMessages("en");
    expect(en.storyParagraphsBeforeQuote).toHaveLength(vi.storyParagraphsBeforeQuote.length);
    expect(en.storyParagraphsAfterQuote).toHaveLength(vi.storyParagraphsAfterQuote.length);
  });

  it("uses the spec copy for the Vietnamese awards title", () => {
    expect(getHomeMessages("vi").awardsTitle).toBe("Hệ thống giải thưởng");
  });
});

describe("prelaunch messages content", () => {
  it("uses the spec copy for the countdown title", () => {
    expect(getPrelaunchMessages("vi").title).toBe("Sự kiện sẽ bắt đầu sau");
    expect(getPrelaunchMessages("en").title).toBe("Event starts in");
  });
});
