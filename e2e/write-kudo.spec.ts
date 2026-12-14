import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { signInTestUser } from "./sign-in-test-user";

const WRITER = "e2e-writer@saa-mock.test";
const ROUTE = "/sun-kudos";
const COMPOSE = "/sun-kudos?compose=1";
const DIALOG_NAME = "Gửi lời cám ơn và ghi nhận đến đồng đội";
const KV_LINK = "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?";
const ERROR_TEXT = "Bạn cần điền đủ Người nhận, Danh hiệu, Lời nhắn gửi và Hashtag để gửi Kudos!";
const PHOTO = readFileSync("public/sun-kudos/kudo-photo.png");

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
const uploadedPaths = new Set<string>();
const STORAGE_PATH = /kudo-images\/([0-9a-f-]{36}\.(?:jpg|png|webp))/;

const dialog = (page: Page) => page.getByRole("dialog", { name: DIALOG_NAME });
const editor = (page: Page) => page.getByTestId("kudo-message-editor");
const chips = (page: Page) => page.getByTestId("hashtag-chip");
const thumbs = (page: Page) => page.getByTestId("kudo-image-thumb");

async function writerProfile() {
  const { data, error } = await db.from("profiles").select("id, user_id, full_name").eq("email", WRITER).maybeSingle();
  if (error) throw error;
  return data;
}

async function openCompose(page: Page) {
  await page.goto(COMPOSE);
  await expect(dialog(page)).toBeVisible();
}

async function setImages(page: Page, count: number, name = "photo") {
  await page.getByTestId("kudo-image-input").setInputFiles(
    Array.from({ length: count }, (_, i) => ({ name: `${name}-${i}.png`, mimeType: "image/png", buffer: PHOTO })),
  );
  await expect(thumbs(page)).toHaveCount(count);
  await expect(page.locator('[data-testid="kudo-image-thumb"][data-uploading="true"]')).toHaveCount(0);
  const srcs = await thumbs(page).locator("img").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
  for (const src of srcs) {
    const match = decodeURIComponent(src).match(STORAGE_PATH);
    if (match) uploadedPaths.add(match[1]);
  }
}

async function pickHashtag(page: Page, label: string) {
  await page.getByTestId("hashtag-add").click();
  await page.getByRole("listbox", { name: "Hashtag" }).getByRole("option", { name: `#${label}`, exact: true }).click();
  await page.keyboard.press("Escape");
}

async function addLink(page: Page, text: string, url: string) {
  await dialog(page).getByRole("button", { name: "Chèn liên kết" }).click();
  const link = page.getByRole("dialog", { name: "Thêm đường dẫn" });
  await link.getByRole("textbox", { name: "Nội dung" }).fill(text);
  await link.getByRole("textbox", { name: "URL" }).fill(url);
  await link.getByRole("button", { name: "Lưu" }).click();
  return link;
}

test.describe("Write Kudo modal", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ context }) => {
    await context.addCookies(await signInTestUser(WRITER));
  });

  test.afterAll(async () => {
    const profile = await writerProfile();
    if (!profile) return;
    const { data: kudos } = await db.from("kudos").select("id").eq("sender_id", profile.id);
    const ids = (kudos ?? []).map((k) => k.id as string);
    if (ids.length) {
      const { data: images } = await db.from("kudo_images").select("url").in("kudo_id", ids);
      for (const image of images ?? []) uploadedPaths.add(image.url as string);
    }
    await db.from("kudos").delete().eq("sender_id", profile.id);
    if (uploadedPaths.size) await db.storage.from("kudo-images").remove([...uploadedPaths]);
  });

  test("/kudos/new redirects to /sun-kudos?compose=1 and opens the dialog", async ({ page, context }) => {
    const response = await context.request.get("/kudos/new", { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    expect(response.headers()["location"]).toBe(COMPOSE);
    await page.goto("/kudos/new");
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page)).toHaveAttribute("aria-modal", "true");
  });

  test("KV link opens the dialog", async ({ page }) => {
    await page.goto(ROUTE);
    const link = page.getByRole("link", { name: KV_LINK });
    await expect(link).toHaveAttribute("href", /compose=1$/);
    await link.click();
    await expect(dialog(page)).toBeVisible();
  });

  test("empty submit shows the error and marks the required fields invalid", async ({ page }) => {
    await openCompose(page);
    await dialog(page).getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(page.getByTestId("write-kudo-error")).toHaveText(ERROR_TEXT);
    for (const id of ["field-recipient", "field-title", "field-message", "field-hashtags"]) {
      await expect(page.getByTestId(id)).toHaveAttribute("data-invalid", "true");
    }
    await expect(dialog(page)).toBeVisible();
  });

  test("message counter follows the typed text", async ({ page }) => {
    await openCompose(page);
    await editor(page).click();
    await page.keyboard.type("Hello");
    await expect(page.getByTestId("kudo-message-counter")).toHaveText("5/1.000");
  });

  test("bold toolbar button wraps typed text in strong", async ({ page }) => {
    await openCompose(page);
    const bold = dialog(page).getByRole("toolbar", { name: "Định dạng văn bản" }).getByRole("button", { name: "In đậm" });
    await editor(page).click();
    await bold.click();
    await page.keyboard.type("Đậm");
    await expect(editor(page).locator("strong")).toHaveText("Đậm");
    await expect(bold).toHaveAttribute("aria-pressed", "true");
  });

  test("add-link dialog validates the URL and inserts an anchor", async ({ page }) => {
    await openCompose(page);
    await editor(page).click();
    const link = await addLink(page, "Example", "not a url");
    await expect(link.getByTestId("add-link-error")).toBeVisible();
    await link.getByRole("textbox", { name: "URL" }).fill("https://example.com");
    await link.getByRole("button", { name: "Lưu" }).click();
    await expect(editor(page).locator('a[href="https://example.com"]')).toHaveText("Example");
    await expect(link).toBeHidden();
  });

  test("hashtags: limit of 5, removal, Escape returns focus", async ({ page }) => {
    await openCompose(page);
    const add = page.getByTestId("hashtag-add");
    await add.click();
    const listbox = page.getByRole("listbox", { name: "Hashtag" });
    const options = listbox.getByRole("option");
    for (let i = 0; i < 5; i++) await options.nth(i).click();
    await expect(chips(page)).toHaveCount(5);
    await expect(listbox.locator('[role="option"][aria-selected="false"]').first()).toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Escape");
    await expect(listbox).toBeHidden();
    await expect(add).toBeFocused();
    const label = ((await chips(page).first().textContent()) ?? "").trim().replace(/^#/, "");
    await chips(page).first().getByRole("button", { name: `Xóa hashtag ${label}` }).click();
    await expect(chips(page)).toHaveCount(4);
  });

  test("a new hashtag can be created from the panel", async ({ page }) => {
    const label = `E2E${Date.now().toString(36).toUpperCase()}`;
    await openCompose(page);
    await page.getByTestId("hashtag-add").click();
    const search = page.getByRole("textbox", { name: "Tìm hoặc tạo hashtag" });
    await search.fill(label);
    await search.press("Enter");
    await expect(chips(page).filter({ hasText: `#${label}` })).toHaveCount(1);
  });

  test("images: max 5, removal, rejects non-images", async ({ page }) => {
    await openCompose(page);
    await setImages(page, 5);
    await expect(page.getByTestId("image-add")).toHaveCount(0);
    await thumbs(page).first().getByRole("button", { name: "Xóa ảnh" }).click();
    await expect(thumbs(page)).toHaveCount(4);
    await expect(page.getByTestId("image-add")).toBeVisible();
    await page.getByTestId("kudo-image-input").setInputFiles({
      name: "bad.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not an image"),
    });
    await expect(page.getByTestId("kudo-image-error")).toBeVisible();
    await dialog(page).getByRole("button", { name: "Hủy" }).click();
    await expect(dialog(page)).toBeHidden();
  });

  test("anonymous checkbox requires a nickname", async ({ page }) => {
    await openCompose(page);
    await dialog(page).getByRole("checkbox", { name: "Gửi lời cám ơn và ghi nhận ẩn danh" }).check();
    await expect(dialog(page).getByRole("textbox", { name: "Nickname ẩn danh" })).toBeVisible();
    await dialog(page).getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(page.getByTestId("field-nickname")).toHaveAttribute("data-invalid", "true");
    await expect(page.getByTestId("write-kudo-error")).toHaveText(ERROR_TEXT);
  });

  test("happy path: the sent kudo heads All Kudos", async ({ page }) => {
    const profile = await writerProfile();
    const title = `E2E Title ${Date.now()}`;
    await openCompose(page);
    const form = dialog(page);

    const recipient = form.getByRole("combobox", { name: "Người nhận" });
    await recipient.fill("Chức");
    const people = page.getByRole("listbox", { name: "Danh sách Sunner" });
    await expect(people.getByRole("option", { name: /Nguyễn Bá Chức/ })).toBeVisible();
    if (profile) await expect(people.getByRole("option", { name: profile.full_name })).toHaveCount(0);
    await people.getByRole("option", { name: /Nguyễn Bá Chức/ }).click();
    await expect(recipient).toHaveValue("Nguyễn Bá Chức");

    await form.getByRole("textbox", { name: "Danh hiệu" }).fill(title);

    await editor(page).click();
    await form.getByRole("button", { name: "In đậm" }).click();
    await page.keyboard.type("Cảm ơn bạn");
    await form.getByRole("button", { name: "In đậm" }).click();
    await page.keyboard.type(" rất nhiều ");
    await page.keyboard.type("@Hiệp");
    await page.getByRole("listbox", { name: "Nhắc tên đồng nghiệp" }).getByRole("option", { name: /Đỗ Hoàng Hiệp/ }).click();
    await expect(editor(page).locator('span[data-type="mention"]')).toHaveText("@Đỗ Hoàng Hiệp");
    await page.keyboard.type(" ");
    await addLink(page, "Xem thêm", "https://example.com/kudo");
    await expect(editor(page).locator('a[href="https://example.com/kudo"]')).toHaveText("Xem thêm");

    await pickHashtag(page, "Wasshoi");
    await expect(chips(page).filter({ hasText: "#Wasshoi" })).toHaveCount(1);
    await setImages(page, 1);

    await form.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(form).toBeHidden();
    await expect(page).not.toHaveURL(/compose/);

    const card = page.getByTestId("all-kudos-list").getByTestId("kudo-card").first();
    await expect(card).toContainText(title);
    await expect(card.locator("strong", { hasText: "Cảm ơn bạn" })).toBeVisible();
    await expect(card.locator('a[rel*="noopener"]')).toBeVisible();
    await expect(card).toContainText("#Wasshoi");
    const srcs = await card.locator("img").evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLImageElement).src)));
    expect(srcs.some((s) => s.includes("/storage/v1/object/sign/kudo-images/"))).toBe(true);
  });

  test("Hủy and Escape discard the draft and close the dialog", async ({ page }) => {
    await openCompose(page);
    const titleBox = dialog(page).getByRole("textbox", { name: "Danh hiệu" });
    await titleBox.fill("Bản nháp");
    await dialog(page).getByRole("button", { name: "Hủy" }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(page).not.toHaveURL(/compose/);
    await page.getByRole("link", { name: KV_LINK }).click();
    await expect(dialog(page)).toBeVisible();
    await expect(titleBox).toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(page).not.toHaveURL(/compose/);
  });
});
