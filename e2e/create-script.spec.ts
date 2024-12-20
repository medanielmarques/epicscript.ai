import { expect, test } from "@playwright/test"

test.describe("Script Creation", () => {
  test("should create a new script and redirect to editor", async ({
    page,
  }) => {
    // Navigate to the scripts page
    await page.goto("/scripts")

    // Click the create script button
    const createButton = page.getByTestId("create-script-button")
    await createButton.click()

    // Wait for navigation and verify we're on the editor page
    await page.waitForURL(/\/editor\/[\w-]+/)

    // Verify the URL matches the expected pattern
    const currentUrl = page.url()
    console.log(currentUrl)
    expect(currentUrl).toMatch(/\/editor\/[\w-]+/)
  })

  test("should redirect to editor when clicking on existing script", async ({
    page,
  }) => {
    // Navigate to the scripts page
    await page.goto("/scripts")

    // Get the first script card and extract its ID from the data attribute
    const scriptCard = page.getByTestId("script-card").first()
    const scriptId = await scriptCard.getAttribute("data-script-id")
    expect(scriptId).toBeTruthy()

    // Click on the script card
    await scriptCard.click()

    // Wait for navigation and verify we're on the editor page with the correct ID
    await page.waitForURL(`/editor/${scriptId}`)

    // Verify the exact URL
    const currentUrl = page.url()
    console.log(currentUrl)
    expect(currentUrl).toEqual(expect.stringContaining(`/editor/${scriptId}`))
  })
})
