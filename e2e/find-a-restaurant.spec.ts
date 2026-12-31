import { expect, test } from "@playwright/test";

test("search, filter, open a restaurant, go back, then use the map", async ({ page }) => {
  // Keep the test off OpenStreetMap's servers, and independent of them.
  await page.route("https://tile.openstreetmap.org/**", (route) => route.abort());

  await page.goto("/");
  const cards = page.getByRole("list", { name: "Restaurants" }).getByRole("listitem");
  await expect(page.getByText("Showing 16 restaurants")).toBeVisible();
  await expect(cards).toHaveCount(16);
  // Long names must be cut short, not push the page wider than the screen.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);

  await page.getByLabel("Search restaurants").fill("luton");
  await expect(page.getByText("4 restaurants found")).toBeVisible();

  await page.getByRole("button", { name: "Filters" }).click();
  const dialog = page.getByRole("dialog", { name: "Filter Restaurants" });
  await dialog.getByText("Caribbean").click();
  await dialog.getByText("££ Moderate", { exact: true }).click();
  await dialog.getByRole("button", { name: "Apply (2)" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("1 restaurant found")).toBeVisible();

  await cards.getByRole("link", { name: "Victoria's Kitchen" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Victoria's Kitchen" })).toBeVisible();
  await expect(page).toHaveTitle(/Victoria's Kitchen/);
  await expect(page.getByRole("link", { name: "Call Restaurant" })).toHaveAttribute(
    "href",
    "tel:+441582535353",
  );

  await page.getByRole("link", { name: "Back to restaurants" }).click();
  await expect(page.getByLabel("Search restaurants")).toHaveValue("luton");
  await expect(cards).toHaveCount(1);

  await page.getByRole("navigation").getByRole("link", { name: "Map" }).click();
  await expect(page.getByRole("button", { name: "1 restaurant" })).toBeVisible();
  await page.getByRole("button", { name: "Victoria's Kitchen" }).click();
  await page.locator(".leaflet-popup").getByRole("link", { name: "Victoria's Kitchen" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Victoria's Kitchen" })).toBeVisible();
});

test("clears a search that finds nothing", async ({ page }) => {
  await page.goto("/?q=sushi");
  await expect(page.getByRole("heading", { name: "No restaurants found" })).toBeVisible();
  await page.getByRole("button", { name: "Clear Filters" }).click();
  await expect(page.getByText("Showing 16 restaurants")).toBeVisible();
  await expect(page.getByLabel("Search restaurants")).toHaveValue("");
});
