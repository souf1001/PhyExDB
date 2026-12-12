import { test, expect } from "@playwright/test"

test.describe("Experiment Detail Page", () => {
  test("should show a not found error for an unknown experiment", async ({ page }) => {
    await page.goto("/experiments/does-not-exist", { waitUntil: "networkidle" })
    await expect(page.getByText("Fehler 404")).toBeVisible()
  })

  test("should send a guest to the login for a draft", async ({ page }) => {
    await page.goto("/experiments/versuch-von-boyle-mariotte", { waitUntil: "networkidle" })
    await expect(page).toHaveURL(/\/login/)
  })
})
