import { expect, test, type Page } from "@playwright/test";

const STORAGE_STATE = "e2e/.auth/user.json";
const ROUTE = "/awards-information";
const CATEGORIES = [
  ["top-talent", "Top Talent", "Top Talent"],
  ["top-project", "Top Project", "Top Project"],
  ["top-project-leader", "Top Project Leader", "Top Project Leader"],
  ["best-manager", "Best Manager", "Best Manager"],
  ["signature-2025-creator", "Signature 2025 - Creator", "Signature 2025 - Creator"],
  ["mvp", "MVP", "MVP (Most Valuable Person)"],
] as const;
const VALUES: Record<string, string[]> = {
  "top-talent": ["10", "7.000.000 VNĐ"],
  "top-project": ["02", "15.000.000 VNĐ"],
  "best-manager": ["01", "10.000.000 VNĐ"],
  "signature-2025-creator": ["5.000.000 VNĐ", "8.000.000 VNĐ"],
  mvp: ["15.000.000 VNĐ"],
};

const categoryNav = (page: Page) => page.getByRole("navigation", { name: "Hạng mục giải thưởng" });
const activeLinks = (page: Page) => categoryNav(page).locator('a[aria-current="true"]');

test.describe("awards information (signed in)", () => {
  test.use({ storageState: STORAGE_STATE });

  test("header marks Awards Information as the current page", async ({ page }) => {
    await page.goto(ROUTE);
    const link = page.locator("header").getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Awards Information" });
    await expect(link).toHaveAttribute("aria-current", "page");
  });

  test("hero shows key visual, subtitle and title", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(page.getByRole("img", { name: "Root Further" })).toBeVisible();
    await expect(page.getByText("Sun* Annual Awards 2025", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Hệ thống giải thưởng SAA 2025" })).toBeVisible();
  });

  test("category nav lists six anchors with Top Talent active initially", async ({ page }) => {
    await page.goto(ROUTE);
    const links = categoryNav(page).getByRole("link");
    await expect(links).toHaveCount(6);
    for (const [i, [slug, name]] of CATEGORIES.entries()) {
      await expect(links.nth(i)).toHaveText(name);
      await expect(links.nth(i)).toHaveAttribute("href", `#${slug}`);
    }
    await expect(activeLinks(page)).toHaveCount(1);
    await expect(categoryNav(page).getByRole("link", { name: "Top Talent" })).toHaveAttribute("aria-current", "true");
  });

  test("each award card has its title, labels and values", async ({ page }) => {
    await page.goto(ROUTE);
    for (const [slug, , title] of CATEGORIES) {
      const card = page.locator(`section#${slug}`);
      await expect(card.getByRole("heading", { level: 2 })).toHaveText(title);
      await expect(card).toContainText("Số lượng giải thưởng:");
      await expect(card).toContainText("Giá trị giải thưởng:");
      for (const value of VALUES[slug] ?? []) await expect(card).toContainText(value);
    }
  });

  test("clicking a category link sets the hash, scrolls and activates it", async ({ page }) => {
    await page.goto(ROUTE);
    await categoryNav(page).getByRole("link", { name: "MVP" }).click();
    await expect(page).toHaveURL(/#mvp$/);
    await expect(page.locator("#mvp")).toBeInViewport();
    await expect(categoryNav(page).getByRole("link", { name: "MVP" })).toHaveAttribute("aria-current", "true");
    await expect(activeLinks(page)).toHaveCount(1);
  });

  test("deep link scrolls to the section and activates its link", async ({ page }) => {
    await page.goto(`${ROUTE}#best-manager`);
    await expect(page.locator("#best-manager")).toBeInViewport();
    await expect(categoryNav(page).getByRole("link", { name: "Best Manager" })).toHaveAttribute("aria-current", "true");
  });

  test("scroll-spy follows the section in view", async ({ page }) => {
    await page.goto(ROUTE);
    await page.locator("#top-project-leader").evaluate((el) => el.scrollIntoView({ block: "start" }));
    await expect(categoryNav(page).getByRole("link", { name: "Top Project Leader", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(activeLinks(page)).toHaveCount(1);
  });

  test("Kudos promo links to /sun-kudos", async ({ page }) => {
    await page.goto(ROUTE);
    const promo = page.getByTestId("kudos-promo");
    await expect(promo.getByRole("heading", { name: "Sun* Kudos" })).toBeVisible();
    await expect(promo.getByRole("link", { name: /Chi tiết/ })).toHaveAttribute("href", "/sun-kudos");
  });

  test("language switcher renders the page in English", async ({ page }) => {
    await page.goto(ROUTE);
    await page.getByTestId("language-switcher").click();
    await page.getByRole("menuitem", { name: "EN" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "SAA 2025 Award System" })).toBeVisible();
    await expect(page.locator("section#top-talent")).toContainText("Number of awards:");
    await expect(page.locator("section#top-talent")).toContainText("Award value:");
  });

  test.describe("mobile viewport", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("category nav stays visible and scrolls to a section", async ({ page }) => {
      await page.goto(ROUTE);
      await expect(categoryNav(page)).toBeVisible();
      await categoryNav(page).getByRole("link", { name: "Top Project", exact: true }).click();
      await expect(page.locator("#top-project")).toBeInViewport();
    });

    test("the active category stays visible in the horizontal nav while scrolling", async ({ page }) => {
      await page.goto(ROUTE);
      await page.locator("#mvp").evaluate((el) => el.scrollIntoView({ block: "start" }));
      const mvpLink = categoryNav(page).getByRole("link", { name: "MVP", exact: true });
      await expect(mvpLink).toHaveAttribute("aria-current", "true");
      await expect(mvpLink).toBeInViewport({ ratio: 0.9 });
    });
  });

  test("a homepage award card opens this page at that award", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("award-card-best-manager").getByRole("link", { name: /Chi tiết/ }).click();
    await expect(page).toHaveURL(/\/awards-information#best-manager$/);
    await expect(page.locator("#best-manager")).toBeInViewport();
    await expect(categoryNav(page).getByRole("link", { name: "Best Manager" })).toHaveAttribute("aria-current", "true");
  });

  test("the URL hash follows the award in view after a deep link", async ({ page }) => {
    await page.goto(`${ROUTE}#best-manager`);
    await expect(page.locator("#best-manager")).toBeInViewport();
    await page.locator("#mvp").evaluate((el) => el.scrollIntoView({ block: "start" }));
    await expect(page).toHaveURL(/#mvp$/);
  });
});
