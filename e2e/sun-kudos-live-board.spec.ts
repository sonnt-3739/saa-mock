import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { DEFAULT_TEST_EMAIL } from "./sign-in-test-user";

const STORAGE_STATE = "e2e/.auth/user.json";
const ROUTE = "/sun-kudos";
const EMPTY_TEXT = "Hiện tại chưa có Kudos nào.";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function serviceClient() {
  const out = execFileSync("supabase", ["status", "-o", "env"], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const env: Record<string, string> = {};
  for (const line of out.split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m) env[m[1]] = m[2];
  }
  const key = env.SERVICE_ROLE_KEY || env.SECRET_KEY;
  if (!env.API_URL || !key) throw new Error("supabase status did not return API_URL / service key");
  return createClient(env.API_URL, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

const db = serviceClient();

async function rows(table: string, select = "*", order?: string[]): Promise<Row[]> {
  let q = db.from(table).select(select);
  for (const col of order ?? []) q = q.order(col, { ascending: false });
  const { data, error } = await q.limit(1000);
  if (error) throw error;
  return (data ?? []) as unknown as Row[];
}

async function loadData() {
  const [kudos, profiles, hashtags, kudoHashtags, hearts, boxes, gifts, departments] = await Promise.all([
    rows("kudos", "*", ["created_at", "id"]),
    rows("profiles"),
    rows("hashtags"),
    rows("kudo_hashtags"),
    rows("kudo_hearts"),
    rows("secret_boxes"),
    rows("gift_awards", "*", ["awarded_at"]),
    rows("departments"),
  ]);
  const me = profiles.find((p) => p.email === DEFAULT_TEST_EMAIL);
  if (!me) throw new Error("e2e user profile missing");
  const nameOf = new Map(profiles.map((p) => [p.id, p.full_name as string]));
  return { kudos, profiles, hashtags, kudoHashtags, hearts, boxes, gifts, departments, me, nameOf };
}

let cached: ReturnType<typeof loadData> | undefined;
const data = () => (cached ??= loadData());

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").toLowerCase();
const num = (s: string | null) => Number((s ?? "").replace(/[^\d]/g, ""));

const allList = (page: Page) => page.getByTestId("all-kudos-list");
const allCards = (page: Page) => allList(page).getByTestId("kudo-card");
const highlightCards = (page: Page) => page.getByTestId("highlight-card");
const pager = (page: Page) => page.getByTestId("highlight-pager");

async function loadAllKudos(page: Page, total: number) {
  for (let i = 0; i < 20; i++) {
    const before = await allCards(page).count();
    const sentinel = page.getByTestId("all-kudos-sentinel");
    if (before >= total || (await sentinel.count()) === 0) return;
    await sentinel.scrollIntoViewIfNeeded().catch(() => undefined);
    await expect.poll(() => allCards(page).count()).toBeGreaterThan(before);
  }
}

async function openFilter(page: Page, testId: "filter-hashtag" | "filter-department") {
  const button = page.getByTestId(testId);
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  return { button, listbox: page.getByRole("listbox") };
}

test.describe("Sun* Kudos live board (signed in)", () => {
  test.use({ storageState: STORAGE_STATE });

  test("header, key visual and section headings", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(
      page.locator("header").getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Sun* Kudos" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 1, name: "Hệ thống ghi nhận và cảm ơn" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?" }),
    ).toHaveAttribute("href", /compose=1$/);
    await expect(page.getByRole("searchbox", { name: "Tìm kiếm profile Sunner" })).toBeVisible();
    for (const name of ["HIGHLIGHT KUDOS", "SPOTLIGHT BOARD", "ALL KUDOS"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
  });

  test("highlight carousel pages through the top kudos", async ({ page }) => {
    const { kudos } = await data();
    const total = Math.min(5, kudos.length);
    await page.goto(ROUTE);
    await expect(highlightCards(page)).toHaveCount(total);
    await expect(pager(page)).toHaveText(`1/${total}`);
    const prev = page.getByTestId("highlight-prev");
    const next = page.getByTestId("highlight-next");
    await expect(prev).toBeDisabled();
    await expect(highlightCards(page).nth(0)).toHaveAttribute("data-active", "true");
    await next.click();
    await expect(pager(page)).toHaveText(`2/${total}`);
    await expect(highlightCards(page).nth(1)).toHaveAttribute("data-active", "true");
    await expect(highlightCards(page).nth(0)).not.toHaveAttribute("data-active", "true");
    for (let i = 2; i < total; i++) await next.click();
    await expect(pager(page)).toHaveText(`${total}/${total}`);
    await expect(next).toBeDisabled();
  });

  test("hashtag filter narrows both sections, resets the pager and closes with Escape", async ({ page }) => {
    const { hashtags, kudoHashtags } = await data();
    const counts = new Map<number, number>();
    for (const kh of kudoHashtags) counts.set(kh.hashtag_id, (counts.get(kh.hashtag_id) ?? 0) + 1);
    const tag = hashtags.find((h) => (counts.get(h.id) ?? 0) > 0)!;
    await page.goto(ROUTE);
    await page.getByTestId("highlight-next").click();
    const { listbox } = await openFilter(page, "filter-hashtag");
    await listbox.getByRole("option", { name: `#${tag.label}`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`[?&]hashtag=${tag.id}(&|$)`));
    await expect(pager(page)).toHaveText(/^1\//);
    await expect(highlightCards(page).first()).toBeVisible();
    for (const card of await highlightCards(page).all()) await expect(card).toContainText(`#${tag.label}`);
    await expect(allCards(page).first()).toBeVisible();
    for (const card of await allCards(page).all()) await expect(card).toContainText(`#${tag.label}`);

    const { button, listbox: again } = await openFilter(page, "filter-hashtag");
    await expect(again).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(again).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("department filter narrows by id and shows the empty state", async ({ page }) => {
    const { departments, kudos, profiles } = await data();
    const deptOfProfile = new Map(profiles.map((p) => [p.id, p.department_id]));
    const used = new Set(kudos.map((k) => deptOfProfile.get(k.receiver_id)));
    const empty = departments.find((d) => !used.has(d.id))!;
    const busy = departments.find((d) => used.has(d.id))!;

    await page.goto(ROUTE);
    let open = await openFilter(page, "filter-department");
    await open.listbox.getByRole("option", { name: busy.code, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`[?&]department=${busy.id}(&|$)`));
    await expect(allCards(page).first()).toBeVisible();

    await page.goto(`${ROUTE}?department=${busy.id}`);
    open = await openFilter(page, "filter-department");
    await open.listbox.getByRole("option", { name: empty.code, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`[?&]department=${empty.id}(&|$)`));
    await expect(page.getByTestId("highlight-carousel").or(page.locator("section").filter({ has: page.getByRole("heading", { name: "HIGHLIGHT KUDOS" }) })).getByText(EMPTY_TEXT).first()).toBeVisible();
    await expect(allList(page).getByText(EMPTY_TEXT).or(page.locator("section").filter({ has: page.getByRole("heading", { name: "ALL KUDOS" }) }).getByText(EMPTY_TEXT))).toBeVisible();
  });

  test("clicking a hashtag chip on a card sets the hashtag filter", async ({ page }) => {
    const { hashtags } = await data();
    await page.goto(ROUTE);
    const chip = allCards(page).first().getByRole("button", { name: /^#/ }).first();
    const label = ((await chip.textContent()) ?? "").trim().replace(/^#/, "");
    const id = hashtags.find((h) => h.label === label)?.id;
    expect(id, `hashtag "${label}" exists in DB`).toBeDefined();
    await chip.click();
    await expect(page).toHaveURL(new RegExp(`[?&]hashtag=${id}(&|$)`));
  });

  test("Copy Link copies the detail URL and shows a toast", async ({ page, context, baseURL }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
    await page.goto(ROUTE);
    const card = allCards(page).first();
    const id = await card.getAttribute("data-kudo-id");
    expect(id).toMatch(new RegExp(`^${UUID}$`));
    await card.getByRole("button", { name: "Copy Link" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Link copied — ready to share!" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${baseURL}/sun-kudos/${id}`);
  });

  test("All Kudos lists newest first and loads more on scroll", async ({ page }) => {
    const { kudos } = await data();
    await page.goto(ROUTE);
    const expectedFirst = kudos.slice(0, 10).map((k) => k.id);
    await expect(allCards(page)).toHaveCount(Math.min(10, kudos.length));
    expect(await allCards(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-kudo-id")))).toEqual(expectedFirst);
    if (kudos.length > 10) {
      await page.getByTestId("all-kudos-sentinel").scrollIntoViewIfNeeded();
      await expect.poll(() => allCards(page).count()).toBeGreaterThan(10);
    }
    await loadAllKudos(page, kudos.length);
    await expect(allCards(page)).toHaveCount(kudos.length);
    expect(await allCards(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-kudo-id")))).toEqual(kudos.map((k) => k.id));
  });

  test("spotlight board shows total, searches names and supports pan/zoom", async ({ page }) => {
    const { kudos, nameOf } = await data();
    const recipients = [...new Set(kudos.map((k) => k.receiver_id as string))].map((id) => nameOf.get(id)!);
    await page.goto(ROUTE);
    const board = page.getByTestId("spotlight-board");
    await expect(page.getByTestId("spotlight-total")).toHaveText(`${kudos.length} KUDOS`);
    const names = board.getByTestId("spotlight-name");
    await expect(names).toHaveCount(recipients.length);

    const search = page.getByRole("searchbox", { name: "Tìm kiếm Sunner" });
    for (const term of ["linh", "hoang"]) {
      const expected = recipients.filter((n) => fold(n).includes(term)).length;
      expect(expected, `seed has Sunners matching "${term}"`).toBeGreaterThan(0);
      await search.fill(term);
      await expect(board.locator('[data-testid="spotlight-name"][data-match="true"]')).toHaveCount(expected);
      await expect(board.locator('[data-testid="spotlight-name"][data-match="false"]')).toHaveCount(recipients.length - expected);
    }
    await search.fill("");
    await expect(board.locator("[data-match]")).toHaveCount(0);

    const toggle = page.getByTestId("spotlight-pan-zoom");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    const canvas = page.getByTestId("spotlight-canvas");
    await expect(canvas).toHaveAttribute("data-zoom", "1");
    await canvas.hover();
    await page.mouse.wheel(0, -400);
    await expect(canvas).not.toHaveAttribute("data-zoom", "1");

    await toggle.click();
    await names.first().click();
    await expect(page).toHaveURL(new RegExp(`/sun-kudos/${UUID}$`));
  });

  test("sidebar shows the viewer stats, Secret Box button and recent gifts", async ({ page }) => {
    const { kudos, hearts, boxes, gifts, me } = await data();
    const received = kudos.filter((k) => k.receiver_id === me.id);
    const receivedIds = new Set(received.map((k) => k.id));
    const rowsExpected: [string, number][] = [
      ["Số Kudos bạn nhận được:", received.length],
      ["Số Kudos bạn đã gửi:", kudos.filter((k) => k.sender_id === me.id).length],
      ["Số tim bạn nhận được:", hearts.filter((h) => receivedIds.has(h.kudo_id)).reduce((s, h) => s + h.weight, 0)],
      ["Số Secret Box bạn đã mở:", boxes.filter((b) => b.owner_id === me.id && b.opened_at).length],
      ["Số Secret Box chưa mở:", boxes.filter((b) => b.owner_id === me.id && !b.opened_at).length],
    ];
    await page.goto(ROUTE);
    const stats = page.getByTestId("kudo-stats");
    for (const [label, value] of rowsExpected) {
      await expect(stats).toContainText(new RegExp(`${label}\\s*${value}(?![\\d.,])`));
    }
    await expect(page.getByRole("button", { name: "Mở Secret Box" })).toBeVisible();
    const list = page.getByTestId("gift-recipients");
    await expect(list.getByText("10 SUNNER NHẬN QUÀ MỚI NHẤT")).toBeVisible();
    const items = list.getByRole("listitem");
    await expect(items).toHaveCount(Math.min(10, gifts.length));
    for (const item of await items.all()) await expect(item).toContainText("Nhận được 1 áo phông SAA");
  });

  test("kudo detail placeholder responds 200", async ({ page }) => {
    const { kudos } = await data();
    const response = await page.goto(`${ROUTE}/${kudos[0].id}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByText("Coming soon", { exact: false })).toHaveCount(0);
    await expect(page.locator("header").getByRole("navigation", { name: "Primary" })).toBeVisible();
  });
});

test.describe("Sun* Kudos heart toggle (serial, mutates shared data)", () => {
  test.use({ storageState: STORAGE_STATE });
  test.describe.configure({ mode: "serial" });

  let snapshot: Row[] = [];

  test.beforeAll(async () => {
    const { hearts, me } = await data();
    snapshot = hearts.filter((h) => h.profile_id === me.id);
  });

  test.afterAll(async () => {
    const { me } = await data();
    await db.from("kudo_hearts").delete().eq("profile_id", me.id);
    if (snapshot.length) await db.from("kudo_hearts").insert(snapshot);
  });

  const heartOf = (card: Locator) => card.getByTestId("kudo-heart");
  const countOf = async (card: Locator) => num(await card.getByTestId("kudo-heart-count").textContent());

  test("toggling a heart flips aria-pressed and changes the count by exactly one", async ({ page }) => {
    const { kudos, me } = await data();
    const target = kudos.find((k) => k.sender_id !== me.id)!;
    await page.goto(ROUTE);
    await loadAllKudos(page, kudos.length);
    const card = allList(page).locator(`[data-kudo-id="${target.id}"]`);
    await card.scrollIntoViewIfNeeded();
    const heart = heartOf(card);
    await expect(heart).toBeEnabled();
    const pressed = (await heart.getAttribute("aria-pressed")) === "true";
    const before = await countOf(card);

    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", String(!pressed));
    await expect.poll(() => countOf(card)).toBe(before + (pressed ? -1 : 1));

    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", String(pressed));
    await expect.poll(() => countOf(card)).toBe(before);
  });

  test("a kudo shown in Highlight and All Kudos keeps one heart state in both cards", async ({ page }) => {
    const { kudos } = await data();
    await page.goto(ROUTE);
    const next = page.getByTestId("highlight-next");
    let highlight = highlightCards(page).and(page.locator('[data-active="true"]'));
    while (await heartOf(highlight).isDisabled()) {
      await next.click();
      highlight = highlightCards(page).and(page.locator('[data-active="true"]'));
    }
    const kudoId = await highlight.locator("[data-kudo-id]").getAttribute("data-kudo-id");
    await loadAllKudos(page, kudos.length);
    const feedCard = allList(page).locator(`[data-kudo-id="${kudoId}"]`);
    await expect(feedCard).toHaveCount(1);
    const pressed = (await heartOf(feedCard).getAttribute("aria-pressed")) === "true";
    const before = await countOf(feedCard);

    await highlight.scrollIntoViewIfNeeded();
    await heartOf(highlight).click();
    await expect(heartOf(highlight)).toHaveAttribute("aria-pressed", String(!pressed));
    await expect(heartOf(feedCard)).toHaveAttribute("aria-pressed", String(!pressed));
    await expect.poll(() => countOf(feedCard)).toBe(before + (pressed ? -1 : 1));

    await feedCard.scrollIntoViewIfNeeded();
    await heartOf(feedCard).click();
    await expect(heartOf(highlight)).toHaveAttribute("aria-pressed", String(pressed));
    await expect.poll(() => countOf(highlight)).toBe(before);
    await expect.poll(() => countOf(feedCard)).toBe(before);
  });

  test("the heart is disabled on a kudo the viewer sent", async ({ page }) => {
    const { kudos, me } = await data();
    const mine = kudos.find((k) => k.sender_id === me.id)!;
    await page.goto(ROUTE);
    await loadAllKudos(page, kudos.length);
    const card = allList(page).locator(`[data-kudo-id="${mine.id}"]`);
    await card.scrollIntoViewIfNeeded();
    await expect(heartOf(card)).toBeDisabled();
  });
});
