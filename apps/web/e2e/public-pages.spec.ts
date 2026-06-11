import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test("renders hero, flow visual, and honest ROI range", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "subscription revenue",
    );
    // The signature visual is present and labeled for assistive tech
    await expect(page.getByRole("img", { name: /Revenue flow/i })).toBeVisible();
    // ROI calculator shows a range, not a point estimate
    await expect(page.getByText("Recoverable / mo")).toBeVisible();
  });

  test("mobile header does not collide", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const header = page.locator("header");
    const logo = header.getByRole("link", { name: /LeakMap/ });
    const demoLink = header.getByRole("link", { name: "Live demo", exact: true });
    const logoBox = await logo.boundingBox();
    const demoBox = await demoLink.boundingBox();
    expect(logoBox).not.toBeNull();
    expect(demoBox).not.toBeNull();
    // nav must start to the right of the logo with breathing room
    expect(demoBox!.x).toBeGreaterThan(logoBox!.x + logoBox!.width + 4);
  });
});

test.describe("demo dashboard", () => {
  test("leak selection drives the detail panel", async ({ page }) => {
    await page.goto("/demo");
    await expect(page.getByText("Demo mode")).toBeVisible();
    // Select the past-due ribbon via its accessible name
    await page.getByRole("button", { name: /Past-due invoices/ }).click();
    await expect(
      page.getByRole("heading", { name: "Past-due invoices" }),
    ).toBeVisible();
    // Drill-down items render
    await expect(page.getByText("accounts@tallgrass.farm")).toBeVisible();
  });

  test("trend chart and gauge agree with the demo snapshot", async ({ page }) => {
    await page.goto("/demo");
    await expect(page.getByRole("img", { name: /Leak Index 78/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /Leak Index over time/ })).toBeVisible();
  });
});

test.describe("sale page", () => {
  test("acquisition memo reflects built status", async ({ page }) => {
    await page.goto("/sale");
    await expect(page.getByText("Working software, pre-revenue")).toBeVisible();
  });
});
