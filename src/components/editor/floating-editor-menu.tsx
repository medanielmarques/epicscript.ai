import { NewAICommandsMenu } from "@/components/editor/new-ai-commands-menu"
import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Editor } from "@tiptap/react"
import { useEffect, useRef, useState } from "react"

// Constantes para configuração do menu flutuante
const MENU_CONFIG = {
  OFFSET_Y: 10,
  SHOW_DELAY_MS: 200,
  AI_MENU_MIN_HEIGHT: 400,
} as const

// Constantes para transformações CSS
const TRANSFORM_CONFIG = {
  FORMATTING_MENU: {
    ABOVE: "translateX(-50%) translateY(-100%)",
    BELOW: "translateX(-50%) translateY(-30%)",
  },
  AI_MENU: {
    ABOVE: "translateX(-63%) translateY(-113%)",
    BELOW: "translateX(-63%) translateY(10.5%)",
  },
} as const

export type FloatingMenuPosition = {
  x: number
  y: number
  show: boolean
  aiMenuBelow: boolean
}

function useFloatingMenu(editor: Editor | null) {
  const [menuPosition, setMenuPosition] = useState<FloatingMenuPosition>({
    x: 0,
    y: 0,
    show: false,
    aiMenuBelow: false,
  })
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const clearExistingTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const hideMenu = () => {
    setMenuPosition((prev) => ({ ...prev, show: false }))
  }

  const calculateMenuPosition = (rect: DOMRect) => {
    const spaceAbove = rect.top
    const shouldPlaceAiMenuBelow = spaceAbove < MENU_CONFIG.AI_MENU_MIN_HEIGHT

    return {
      x: rect.left + window.scrollX + rect.width / 2,
      y: rect.top + window.scrollY - MENU_CONFIG.OFFSET_Y,
      show: true,
      aiMenuBelow: shouldPlaceAiMenuBelow,
    }
  }

  useEffect(() => {
    const updateMenu = () => {
      if (!editor) return

      clearExistingTimeout()
      hideMenu()

      timeoutRef.current = setTimeout(() => {
        const selection = window.getSelection()
        if (!selection || selection.isCollapsed) {
          hideMenu()
          return
        }

        const range = selection.getRangeAt(0)
        const rect = range.getBoundingClientRect()
        const newPosition = calculateMenuPosition(rect)

        setMenuPosition(newPosition)
      }, MENU_CONFIG.SHOW_DELAY_MS)
    }

    editor?.on("selectionUpdate", updateMenu)

    return () => {
      editor?.off("selectionUpdate", updateMenu)
      clearExistingTimeout()
    }
  }, [editor])

  return menuPosition
}

export function FloatingEditorMenu() {
  const { editor } = useScriptEditorContext()
  const { setIsFloatingMenuOpen } = useIsFloatingMenuOpen()
  const position = useFloatingMenu(editor)

  // Esconde o FooterMenu quando esse menu está aberto
  useEffect(() => {
    setIsFloatingMenuOpen(Boolean(position.show))
  }, [setIsFloatingMenuOpen, position.show])

  if (!position.show) return null

  const getFormattingMenuTransform = () => {
    return position.aiMenuBelow
      ? TRANSFORM_CONFIG.FORMATTING_MENU.BELOW
      : TRANSFORM_CONFIG.FORMATTING_MENU.ABOVE
  }

  const getAiMenuTransform = () => {
    return position.aiMenuBelow
      ? TRANSFORM_CONFIG.AI_MENU.BELOW
      : TRANSFORM_CONFIG.AI_MENU.ABOVE
  }

  return (
    <>
      {/* Menu de formatação */}
      <div
        className="fixed z-50 flex gap-1 rounded-md border bg-popover p-1 shadow-lg"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: getFormattingMenuTransform(),
        }}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1">
            <TextStyleSelector />
            <TextFormattingButtons />
          </div>
        </div>
      </div>

      {/* Menu AI Commands */}
      <div
        className="fixed z-50 flex gap-1"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: getAiMenuTransform(),
        }}
      >
        <NewAICommandsMenu />
      </div>
    </>
  )
}
