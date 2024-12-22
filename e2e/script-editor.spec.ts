import { expect, test } from "@playwright/test"

test.describe("Script Editor", () => {
  let scriptUrl: string

  test.beforeEach(async ({ page }) => {
    await page.goto("/scripts", { waitUntil: "networkidle" })

    await page
      .getByTestId("create-script-button")
      .waitFor({ state: "visible", timeout: 10000 })
    await page.getByTestId("create-script-button").click()

    await Promise.all([
      page.waitForURL(/\/editor\/[\w-]+/, {
        waitUntil: "networkidle",
        timeout: 60000,
      }),
      page.waitForLoadState("domcontentloaded"),
    ])

    scriptUrl = page.url()

    await page
      .getByTestId("editor-content")
      .waitFor({ state: "visible", timeout: 10000 })
  })

  test("user can update the title", async ({ page }) => {
    await page.goto(scriptUrl)
    await page.waitForLoadState("networkidle")

    const titleInput = page.getByTestId("script-title-input")
    await titleInput.waitFor({ state: "visible" })

    await titleInput.click()
    await titleInput.clear()
    const newTitle = "Updated Script Title"
    await titleInput.fill(newTitle)

    await titleInput.blur()

    await page.waitForTimeout(2000)

    await page.reload()
    await page.waitForLoadState("networkidle")

    await expect(titleInput).toHaveValue(newTitle, { timeout: 2000 })
  })

  test("user can update the script content", async ({ page }) => {
    await page.goto(scriptUrl)
    await page.waitForLoadState("networkidle")

    const editor = page.getByTestId("editor-content")
    await editor.waitFor({ state: "visible" })

    await editor.click()

    const testContent = "This is a test script content."
    await page.keyboard.type(testContent)

    await page.waitForTimeout(2000)

    await page.reload()
    await page.waitForLoadState("networkidle")

    await expect(editor).toContainText(testContent, { timeout: 2000 })
  })

  test.describe("Export script functionality", () => {
    test.beforeEach(async ({ page }) => {
      // Navigate to the script and add some content
      await page.goto(scriptUrl)
      await page.waitForLoadState("networkidle")

      // Add title and content to export
      const titleInput = page.getByTestId("script-title-input")
      await titleInput.fill("Test Export Document")

      const editor = page.getByTestId("editor-content")
      await editor.click()
      await page.keyboard.type("This is some test content for export.")

      // Wait for auto-save
      await page.waitForTimeout(2000)
    })

    test("can export as PDF", async ({ page }) => {
      // Start waiting for download before clicking
      const downloadPromise = page.waitForEvent("download")

      // Open export menu and click PDF option
      await page.getByTestId("export-menu-trigger").click()
      await page.getByTestId("export-menu-item-pdf").click()

      // Wait for the download to start
      const download = await downloadPromise

      // Verify filename
      expect(download.suggestedFilename()).toMatch(/\.pdf$/)
    })

    test("can export as DOCX", async ({ page }) => {
      const downloadPromise = page.waitForEvent("download")

      await page.getByTestId("export-menu-trigger").click()
      await page.getByTestId("export-menu-item-docx").click()

      const download = await downloadPromise
      expect(download.suggestedFilename()).toMatch(/\.docx$/)
    })

    test("can export as TXT", async ({ page }) => {
      const downloadPromise = page.waitForEvent("download")

      await page.getByTestId("export-menu-trigger").click()
      await page.getByTestId("export-menu-item-txt").click()

      const download = await downloadPromise
      expect(download.suggestedFilename()).toMatch(/\.txt$/)
    })
  })
})
