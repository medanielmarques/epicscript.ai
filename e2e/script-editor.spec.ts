import { expect, test } from "@playwright/test"

test.describe("Script Editor", () => {
  let scriptUrl: string

  test.beforeEach(async ({ page }) => {
    await page.goto("/scripts")
    await page.getByTestId("create-script-button").click()

    await page.waitForURL(/\/editor\/[\w-]+/)
    scriptUrl = page.url()
    await page.waitForLoadState("networkidle")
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
})
