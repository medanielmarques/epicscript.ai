import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"
import { Button } from "@/components/ui/button"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Separator } from "@radix-ui/react-dropdown-menu"
import { Editor } from "@tiptap/react"
import { Sparkles } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { AICommandsMenu } from "./ai-commands-menu"

// Constantes para configuração do menu flutuante
const MENU_CONFIG = {
  OFFSET_Y: 10,
  SHOW_DELAY_MS: 200,
} as const

export type FloatingMenuPosition = {
  x: number
  y: number
  show: boolean
}

function useFloatingMenu(editor: Editor | null) {
  const [menuPosition, setMenuPosition] = useState<FloatingMenuPosition>({
    x: 0,
    y: 0,
    show: false,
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
    return {
      x: rect.left + window.scrollX + rect.width / 2,
      y: rect.top + window.scrollY - MENU_CONFIG.OFFSET_Y,
      show: true,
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
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false)

  // Esconde o FooterMenu quando esse menu está aberto
  useEffect(() => {
    setIsFloatingMenuOpen(Boolean(position.show))
  }, [setIsFloatingMenuOpen, position.show])

  if (!position.show) return null

  return (
    <div
      className="fixed z-50 flex items-center gap-1 rounded-md border bg-popover p-1 shadow-lg"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translateX(-50%) translateY(-100%)",
      }}
    >
      <AICommandsMenu editor={editor} />

      <Separator className="mx-1 h-6 w-px bg-border" />

      <TextStyleSelector />
      <TextFormattingButtons />
    </div>
  )
}
