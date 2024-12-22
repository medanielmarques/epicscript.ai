import { expect, test } from "@playwright/test"

test.describe("Research Cards", () => {
  let scriptUrl: string

  test.beforeEach(async ({ page }) => {
    // Wait for the initial page load with networkidle
    await page.goto("/scripts", { waitUntil: "networkidle" })

    // Wait for the create button to be ready and visible
    await page
      .getByTestId("create-script-button")
      .waitFor({ state: "visible", timeout: 10000 })
    await page.getByTestId("create-script-button").click()

    // Wait for navigation with more specific conditions
    await Promise.all([
      page.waitForURL(/\/editor\/[\w-]+/, {
        waitUntil: "networkidle",
        timeout: 60000,
      }),
      page.waitForLoadState("domcontentloaded"),
    ])

    scriptUrl = page.url()
  })

  test("creates card when hitting Enter on long paragraph", async ({
    page,
  }) => {
    await page.goto(scriptUrl)
    const editor = page.getByTestId("editor-content")

    const longText =
      "This is a very long paragraph that should trigger the creation of a research card. It needs to be more than 150 characters long so I'm making sure it's lengthy enough to pass that threshold and generate a new card automatically."

    await editor.click()
    await page.keyboard.type(longText)
    await page.keyboard.press("Enter")

    // Wait for card to appear
    await expect(page.getByTestId("research-card-trigger").first()).toBeVisible(
      { timeout: 5000 },
    )
  })

  test.describe("Card Interactions", () => {
    test.beforeEach(async ({ page }) => {
      // Create a card first
      await page.goto(scriptUrl)
      const editor = page.getByTestId("editor-content")
      const longText =
        "This is a very long paragraph that should trigger the creation of a research card. It needs to be more than 150 characters long so I'm making sure it's lengthy enough to pass that threshold and generate a new card automatically."
      await editor.click()
      await page.keyboard.type(longText)
      await page.keyboard.press("Enter")

      // Wait for the card to be fully loaded
      await page.waitForTimeout(2000)
      await expect(page.getByTestId("research-card-trigger")).toBeVisible()
    })

    test("can expand and collapse card", async ({ page }) => {
      const cardTrigger = page.getByTestId("research-card-trigger")

      // Card should start expanded by default
      await expect(
        page.getByTestId("research-card-tabs-trigger-essentials"),
      ).toBeVisible()

      // Collapse card
      await cardTrigger.click()
      await expect(
        page.getByTestId("research-card-tabs-trigger-essentials"),
      ).not.toBeVisible()

      // Expand card again
      await cardTrigger.click()
      await expect(
        page.getByTestId("research-card-tabs-trigger-essentials"),
      ).toBeVisible()
    })

    test("can delete card", async ({ page }) => {
      await page.getByTestId("research-card-menu-trigger").click()
      await page.getByTestId("research-card-menu-item-delete").click()

      // Verify card is removed
      await expect(page.getByTestId("research-card-trigger")).not.toBeVisible()
    })

    test("can regenerate card", async ({ page }) => {
      await page.getByTestId("research-card-menu-trigger").click()
      await page.getByTestId("research-card-menu-item-regenerate").click()

      // Verify loading state appears and disappears
      await expect(page.getByTestId("research-card-trigger")).toBeVisible()
    })

    test("can navigate between tabs and verify content", async ({ page }) => {
      // First verify card is expanded by default
      await expect(
        page.getByTestId("research-card-tabs-trigger-essentials"),
      ).toBeVisible()

      // Test Essentials tab (should be default)
      await expect(page.getByText("Key Points", { exact: true })).toBeVisible()
      await expect(page.getByText("Quick Facts", { exact: true })).toBeVisible()

      // Test Research tab
      await page.getByTestId("research-card-tabs-trigger-research").click()
      await expect(
        page.getByText("Research Suggestions", { exact: true }),
      ).toBeVisible()
      await expect(page.getByText("Sources", { exact: true })).toBeVisible()

      // Test Insights tab
      await page.getByTestId("research-card-tabs-trigger-insights").click()
      await expect(page.getByText("Angles", { exact: true })).toBeVisible()
      await expect(
        page.getByText("Visual Ideas", { exact: true }),
      ).toBeVisible()
      await expect(page.getByText("Context", { exact: true })).toBeVisible()
    })
  })
})
