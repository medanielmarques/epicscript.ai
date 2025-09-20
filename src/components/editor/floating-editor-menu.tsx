import { AICommandsMenu } from "@/components/editor/ai-commands-menu"
import { NewAICommandsMenu } from "@/components/editor/new-ai-commands-menu"
import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useIsFloatingMenuOpen } from "@/hooks/use-is-floating-menu-open"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Editor } from "@tiptap/react"
import { Sparkles } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const MENU_OFFSET_Y = 10
const ICON_SIZE = "h-4 w-4"
const AI_MENU_HEIGHT = 400 // Altura aproximada do menu AI Commands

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

  useEffect(() => {
    function updateMenu() {
      if (!editor) return

      // Limpa timeout anterior se existir
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Esconde o menu imediatamente
      setMenuPosition((prev) => ({ ...prev, show: false }))

      // Delay de 500ms para mostrar o menu
      timeoutRef.current = setTimeout(() => {
        const selection = window.getSelection()
        if (!selection || selection.isCollapsed) {
          setMenuPosition((prev) => ({ ...prev, show: false }))
          return
        }

        const range = selection.getRangeAt(0)
        const rect = range.getBoundingClientRect()

        // Verifica se há espaço suficiente em cima para o menu AI Commands
        const spaceAbove = rect.top
        const aiMenuBelow = spaceAbove < AI_MENU_HEIGHT

        setMenuPosition({
          x: rect.left + window.scrollX + rect.width / 2,
          y: rect.top + window.scrollY - MENU_OFFSET_Y,
          show: true,
          aiMenuBelow,
        })
      }, 200)
    }

    editor?.on("selectionUpdate", updateMenu)
    return () => {
      editor?.off("selectionUpdate", updateMenu)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [editor])

  return menuPosition
}

function AICommandsSection({ editor }: { editor: Editor | null }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            data-testid="ai-commands-trigger"
            size="sm"
            variant="ghost"
            className="hover:bg-accent"
          >
            <Sparkles className={`mr-2 ${ICON_SIZE}`} />
            AI Commands
          </Button>
        </DropdownMenuTrigger>
      </DropdownMenu>
    </>
  )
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

  return (
    <>
      {/* Menu de formatação */}
      <div
        className="fixed z-50 flex gap-1 rounded-md border bg-popover p-1 shadow-lg"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: position.aiMenuBelow
            ? "translateX(-50%) translateY(-30%)"
            : "translateX(-50%) translateY(-100%)",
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
          transform: position.aiMenuBelow
            ? "translateX(-63%) translateY(9%)"
            : "translateX(-63%) translateY(-113%)",
        }}
      >
        <NewAICommandsMenu />
      </div>
    </>
  )
}
