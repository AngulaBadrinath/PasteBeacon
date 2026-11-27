import { neon } from "@neondatabase/serverless";
import { expect, test } from "@playwright/test";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

async function cleanupPlaywrightPastes(ids: string[]): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url || ids.length === 0) return;
  const sql = neon(url);
  for (const id of ids) {
    await sql`DELETE FROM pastes WHERE id = ${id}`;
  }
}

test.describe("PasteBeacon P0 UI & error handling", () => {
  test("home page renders workstation controls, validates blank input, and handles mobile layout", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "New Paste" }),
    ).toBeVisible();
    await expect(page.getByLabel("Paste content")).toBeVisible();
    await expect(page.getByLabel("Expiration (TTL)")).toBeVisible();
    await expect(page.getByLabel("Maximum API Views")).toBeVisible();

    // Whitespace-only input must trigger clear accessible validation feedback
    await page.getByLabel("Paste content").fill("   \n\t  ");
    await page.getByRole("button", { name: "Create Paste" }).click();
    await expect(page.locator("#paste-form-error")).toContainText(
      /empty or whitespace-only/i,
    );

    // Custom TTL validation feedback
    await page.getByLabel("Paste content").fill("valid snippet");
    await page.getByLabel("Expiration (TTL)").selectOption("custom");
    await page.getByLabel("Custom TTL in seconds").fill("0");
    await page.getByRole("button", { name: "Create Paste" }).click();
    await expect(page.locator("#paste-form-error")).toContainText(
      /integer >= 1/i,
    );

    // Theme toggle switches dark <-> light cleanly
    await page.getByRole("button", { name: /Switch to light theme/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // Responsive check at 375px mobile width: zero horizontal page overflow
    await page.setViewportSize({ width: 375, height: 812 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("unavailable or missing paste returns HTTP 404 and renders unavailable view", async ({
    page,
  }) => {
    const response = await page.goto("/p/missing");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Paste Unavailable" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Create a New Paste" }),
    ).toBeVisible();
  });

  test("full persisted create -> share -> safe non-consuming view -> API consumption -> exhaustion -> 404 + unlimited flow", async ({
    page,
    request,
  }) => {
    test.skip(
      !hasDatabaseUrl,
      "DATABASE_URL is not configured; live DB E2E persistence flow skipped.",
    );

    const createdIds: string[] = [];

    try {
      // 1. Constrained paste (TTL + max_views = 2)
      const payload =
        "  line 1\n\t<script>window.__xss=true</script>\n<img src=x onerror=\"window.__xss=true\">  ";

      await page.goto("/");
      await page.getByLabel("Paste content").fill(payload);
      await page.getByLabel("Expiration (TTL)").selectOption("3600");
      await page.getByLabel("Maximum API Views").selectOption("2");
      await page.getByRole("button", { name: "Create Paste" }).click();

      await expect(
        page.getByRole("heading", { name: "Your shareable link is ready" }),
      ).toBeVisible();

      const shareUrl = await page.locator("#share-url-output").inputValue();
      expect(shareUrl).toMatch(/\/p\/[A-Za-z0-9_-]{22}$/);
      const id = shareUrl.split("/p/")[1] ?? "";
      createdIds.push(id);

      // Navigate to /p/:id — must render safely without consuming API views
      await page.getByRole("link", { name: "Open Paste" }).click();
      await expect(page.locator("pre code")).toContainText(
        "<script>window.__xss=true</script>",
      );
      await expect(page.getByText("API views left: 2")).toBeVisible();

      const xssTriggered = await page.evaluate(
        () => (window as { __xss?: boolean }).__xss,
      );
      expect(xssTriggered).toBeUndefined();

      // Reload /p/:id again — still 2 API views left
      await page.reload();
      await expect(page.getByText("API views left: 2")).toBeVisible();

      // Consume view 1 via API
      const api1 = await request.get(`/api/pastes/${id}`);
      expect(api1.status()).toBe(200);
      const api1Body = (await api1.json()) as {
        content: string;
        remaining_views: number;
      };
      expect(api1Body.content).toBe(payload);
      expect(api1Body.remaining_views).toBe(1);

      // Consume final permitted view 2 via API
      const api2 = await request.get(`/api/pastes/${id}`);
      expect(api2.status()).toBe(200);
      const api2Body = (await api2.json()) as { remaining_views: number };
      expect(api2Body.remaining_views).toBe(0);

      // Next API fetch returns 404
      const api3 = await request.get(`/api/pastes/${id}`);
      expect(api3.status()).toBe(404);

      // Viewer now displays 404 Unavailable state
      const exhaustedView = await page.goto(`/p/${id}`);
      expect(exhaustedView?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { name: "Paste Unavailable" }),
      ).toBeVisible();

      // 2. Normal unlimited paste
      await page.goto("/");
      await page.getByLabel("Paste content").fill("unlimited paste\nline 2");
      await page.getByRole("button", { name: "Create Paste" }).click();
      await expect(
        page.getByRole("heading", { name: "Your shareable link is ready" }),
      ).toBeVisible();
      const unlUrl = await page.locator("#share-url-output").inputValue();
      const unlId = unlUrl.split("/p/")[1] ?? "";
      createdIds.push(unlId);

      await page.getByRole("link", { name: "Open Paste" }).click();
      await expect(page.locator("pre code")).toContainText("unlimited paste");
    } finally {
      await cleanupPlaywrightPastes(createdIds);
    }
  });
});
