import { MOCK_RESPONSES } from "@/server/api/mocks/ask-ai-mock"
import { SimplificationStyle } from "@/server/api/routers/ai"
import { type Page, expect, test } from "@playwright/test"

test.describe("AI Commands Menu", () => {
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
        timeout: 20000,
      }),
      page.waitForLoadState("domcontentloaded"),
    ])

    scriptUrl = page.url()

    // Add some initial text to work with
    const editor = page.getByTestId("editor-content")
    await editor.click()
    await page.keyboard.type(
      "This is some sample text that we'll use to test the AI commands.",
    )
  })

  const selectAllText = async (page: Page) => {
    await page.getByTestId("editor-content").click()
    await page.keyboard.press("Control+A")
  }

  test("should be able to ask AI about selected text", async ({ page }) => {
    await selectAllText(page)

    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Type a question
    await page.fill(
      "[data-testid='ai-commands-prompt-input']",
      "What is the main idea?",
    )

    // Click ask button
    await page.click("[data-testid='ai-commands-ask-button']")

    // Wait for response and check mock content
    const response = await page.getByTestId("ai-commands-answer")
    await expect(response).toBeVisible()
    await expect(response).toHaveText(
      "This is a custom response to your prompt. I'm here to help you with your writing!",
    )
  })

  test("should be able to simplify text in different styles", async ({
    page,
  }) => {
    await selectAllText(page)

    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Open simplify submenu
    await page.click("[data-testid='ai-commands-simplify-trigger']")

    // Test each simplification style
    const styles = Object.keys(SimplificationStyle) as Array<
      keyof typeof SimplificationStyle
    >

    for (const style of styles) {
      await selectAllText(page)
      await page.click("[data-testid='ai-commands-trigger']")
      await page.click("[data-testid='ai-commands-simplify-trigger']")
      await page.click(
        `[data-testid='ai-commands-simplify-${style.toLowerCase()}']`,
      )

      // Wait for editor content to change and check mock content
      const expectedText = MOCK_RESPONSES.SIMPLIFY[style]
      await expect(page.getByTestId("editor-content")).toHaveText(expectedText)
    }
  })

  test("should be able to analyze text", async ({ page }) => {
    await selectAllText(page)

    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Open analyze submenu
    await page.click("[data-testid='ai-commands-analyze-trigger']")

    // Test depth analysis
    await page.click("[data-testid='ai-commands-analyze-depth']")
    await expect(page.getByTestId("editor-content")).toHaveText(
      MOCK_RESPONSES.ANALYZE.MORE_DEPTH,
    )

    await selectAllText(page)
    await page.click("[data-testid='ai-commands-trigger']")
    await page.click("[data-testid='ai-commands-analyze-trigger']")

    // Test opposing argument
    await page.click("[data-testid='ai-commands-analyze-opposing']")
    await expect(page.getByTestId("editor-content")).toHaveText(
      MOCK_RESPONSES.ANALYZE.OPPOSING_ARGUMENT,
    )
  })

  test("should be able to summarize text", async ({ page }) => {
    await selectAllText(page)

    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Click summarize
    await page.click("[data-testid='ai-commands-summarize']")

    // Wait for editor content to change and check mock content
    await expect(page.getByTestId("editor-content")).toHaveText(
      MOCK_RESPONSES.SUMMARIZE,
    )
  })

  test("should be able to make text longer", async ({ page }) => {
    await selectAllText(page)

    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Click make longer
    await page.click("[data-testid='ai-commands-make-longer']")

    // Wait for editor content to change and check mock content
    await expect(page.getByTestId("editor-content")).toHaveText(
      MOCK_RESPONSES.MAKE_LONGER,
    )
  })

  test("should handle errors gracefully", async ({ page }) => {
    // Open AI commands menu
    await page.click("[data-testid='ai-commands-trigger']")

    // Clear the editor
    await page.getByTestId("editor-content").click()
    await page.keyboard.press("Control+A")
    await page.keyboard.press("Backspace")

    // Try to ask without any text
    await page.fill(
      "[data-testid='ai-commands-prompt-input']",
      "What is this about?",
    )
    await page.click("[data-testid='ai-commands-ask-button']")

    // Should show some error indication
    await expect(page.getByTestId("ai-commands-error")).toBeVisible()
  })
})
