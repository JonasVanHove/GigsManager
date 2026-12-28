import { expect, test } from "@playwright/test";

test("keeps the landing page hydrated when Supabase auth storage exists", async ({ page }) => {
  const reactHydrationErrors: string[] = [];
  page.on("pageerror", (error) => {
    if (/React error #(418|423)/.test(error.message)) {
      reactHydrationErrors.push(error.message);
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem("sb-hydration-test-marker", "not-a-real-session-token");
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Manage your gigs, not spreadsheets" })
  ).toBeVisible();

  expect(reactHydrationErrors).toEqual([]);
});
