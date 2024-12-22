import { expect, test } from "@playwright/test"

test.describe("Script Creation", () => {
  test("should create a new script and redirect to editor", async ({
    page,
  }) => {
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

    // Verify the URL matches the expected pattern
    const currentUrl = page.url()
    expect(currentUrl).toMatch(/\/editor\/[\w-]+/)

    // Verify we're on the editor page by checking for editor-specific elements
    await expect(page.getByTestId("editor-content")).toBeVisible({
      timeout: 10000,
    })
  })

  test("should redirect to editor when clicking on existing script", async ({
    page,
  }) => {
    // Wait for the initial page load with networkidle
    await page.goto("/scripts", { waitUntil: "networkidle" })

    // Get the first script card and extract its ID from the data attribute
    const scriptCard = page.getByTestId("script-card").first()
    await scriptCard.waitFor({ state: "visible", timeout: 10000 })
    const scriptId = await scriptCard.getAttribute("data-script-id")
    expect(scriptId).toBeTruthy()

    // Click on the script card
    await scriptCard.click()

    // Wait for navigation with more specific conditions
    await Promise.all([
      page.waitForURL(/\/editor\/[\w-]+/, {
        waitUntil: "networkidle",
        timeout: 60000,
      }),
      page.waitForLoadState("domcontentloaded"),
    ])

    // Verify we're on the editor page
    const currentUrl = page.url()
    expect(currentUrl).toContain(`/editor/${scriptId}`)
    await expect(page.getByTestId("editor-content")).toBeVisible({
      timeout: 10000,
    })
  })
})
