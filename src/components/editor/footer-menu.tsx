import { TextStyleSelector } from "@/components/editor/text-style-selector"
import { Button } from "@/components/ui/button"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Redo, Undo } from "lucide-react"

export function FooterMenu() {
  const { editor } = useScriptEditorContext()

  return (
    <div className="border-t border-border/30">
      <div className="px-2 py-2 sm:px-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TextStyleSelector />

            <div className="flex items-center">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={() => editor?.chain().focus().undo().run()}
                disabled={!editor?.can().undo()}
              >
                <Undo className="h-4 w-4" />
              </Button>

              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={() => editor?.chain().focus().redo().run()}
                disabled={!editor?.can().redo()}
              >
                <Redo className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <InfoSection />
        </div>
      </div>
    </div>
  )
}

function InfoSection() {
  return (
    <div className="flex gap-2 text-xs">
      <div className="rounded bg-muted px-2 py-1">
        <span className="font-medium">1000</span>
        <span className="ml-1 text-muted-foreground">words</span>
      </div>
      <div className="rounded bg-muted px-2 py-1">
        <span className="font-medium">10</span>
        <span className="ml-1 text-muted-foreground">min</span>
      </div>
      <div className="rounded bg-muted px-2 py-1">
        <span className="font-medium">10</span>
        <span className="ml-1 text-muted-foreground">grade</span>
      </div>
      <div className="rounded bg-muted px-2 py-1">
        <span className="font-medium">10</span>
        <span className="ml-1 text-muted-foreground">readability</span>
      </div>
    </div>
  )
}
