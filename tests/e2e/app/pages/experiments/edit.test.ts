import { test, expect } from "@playwright/test"

test.describe("Experiment Edit Page", () => {
  // The seeded draft has no content for the newer risk assessment section, like experiments created before it existed.
  test("should render the editors for an experiment with a missing section", async ({ page }) => {
    const recursionErrors: string[] = []
    page.on("console", (message) => {
      if (message.text().includes("Maximum recursive updates")) recursionErrors.push(message.text())
    })

    await page.goto("/login", { waitUntil: "networkidle" })
    await page.locator("#email").fill("user@test.test")
    await page.locator("#password").fill("password")
    await page.getByRole("button", { name: "Anmelden" }).click()
    await expect(page).toHaveURL("/profile")

    await page.goto("/experiments/mine", { waitUntil: "networkidle" })
    await page.locator("div").filter({ hasText: /^Versuch von Boyle-Mariotte/ })
      .getByRole("button", { name: "Bearbeiten" }).click()
    await expect(page.getByText("Versuch bearbeiten")).toBeVisible()

    await expect(page.locator(".ProseMirror")).toHaveCount(7)
    expect(recursionErrors).toEqual([])
  })
})
