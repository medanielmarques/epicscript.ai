import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Editor } from "@tiptap/react"
import { useEffect, useRef, useState } from "react"

import { AICommandsMenu } from "./ai-commands-menu"

// Constantes para configuração do menu flutuante
const MENU_CONFIG = {
  OFFSET_Y: -40,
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
  const menuRef = useRef<HTMLDivElement>(null)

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

  // Listener global para fechar o menu quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuPosition.show) return

      const target = event.target as Node
      const editorElement = editor?.view.dom

      // Se clicou no menu ou no editor, não fecha
      if (
        menuRef.current?.contains(target) ||
        editorElement?.contains(target)
      ) {
        return
      }

      // Se clicou fora do editor e do menu, fecha o menu
      hideMenu()
    }

    if (menuPosition.show) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [menuPosition.show, editor])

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

  return { menuPosition, menuRef }
}

export function FloatingEditorMenu() {
  const { editor } = useScriptEditorContext()
  const { setIsFloatingMenuOpen } = useIsFloatingMenuOpen()
  const { menuPosition, menuRef } = useFloatingMenu(editor)

  // Esconde o FooterMenu quando esse menu está aberto
  useEffect(() => {
    setIsFloatingMenuOpen(Boolean(menuPosition.show))
  }, [setIsFloatingMenuOpen, menuPosition.show])

  if (!menuPosition.show) return null

  return (
    <div
      ref={menuRef}
      className="fixed z-50 flex flex-col items-start gap-1"
      style={{
        left: `${menuPosition.x}px`,
        top: `${menuPosition.y}px`,
        transform: "translateX(-50%) translateY(-100%)",
      }}
    >
      <div className="flex items-center gap-1 rounded-md border bg-popover p-1 shadow-lg">
        <TextStyleSelector />
        <TextFormattingButtons />
      </div>

      <div className="flex items-center gap-1 rounded-md border bg-popover p-1 shadow-lg">
        <AICommandsMenu editor={editor} />
      </div>
    </div>
  )
}
