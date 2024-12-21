import { expect, test } from "@playwright/test"

test.describe("Script Editor", () => {
  let scriptUrl: string

  test.beforeEach(async ({ page }) => {
    // Navigate to scripts page and create a new script
    await page.goto("/scripts")
    await page.getByTestId("create-script-button").click()

    // Wait for navigation and store the URL for future use
    await page.waitForURL(/\/editor\/[\w-]+/)
    scriptUrl = page.url()
    await page.waitForLoadState("networkidle")
  })

  test("user can update the title", async ({ page }) => {
    // Navigate to the script we created
    await page.goto(scriptUrl)
    await page.waitForLoadState("networkidle")

    const titleInput = page.getByTestId("script-title-input")
    await titleInput.waitFor({ state: "visible" })

    await titleInput.click()
    await titleInput.clear()
    const newTitle = "Updated Script Title"
    await titleInput.fill(newTitle)

    // Trigger blur to save
    await titleInput.blur()

    // Wait for auto-save
    await page.waitForTimeout(2000)

    // Reload and wait for the page to be fully loaded
    await page.reload()
    await page.waitForLoadState("networkidle")

    // Wait for the title to be populated from the API
    await expect(titleInput).toHaveValue(newTitle, { timeout: 2000 })
  })

  test("user can update the script content", async ({ page }) => {
    // Navigate to the script we created
    await page.goto(scriptUrl)
    await page.waitForLoadState("networkidle")

    // Wait for the editor to be ready
    const editor = page.getByTestId("editor-content")
    await editor.waitFor({ state: "visible" })

    await editor.click()

    // Type some content
    const testContent = "This is a test script content."
    await page.keyboard.type(testContent)

    // Wait for auto-save
    await page.waitForTimeout(2000)

    // Reload and wait for content to load
    await page.reload()
    await page.waitForLoadState("networkidle")

    // Wait for content to be populated and verify
    await expect(editor).toContainText(testContent, { timeout: 2000 })
  })
})
