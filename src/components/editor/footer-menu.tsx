import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"

export function FooterMenu() {
  return (
    <div className="border-t bg-background">
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            <TextStyleSelector />
            <TextFormattingButtons />
          </div>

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
        </div>
      </div>
    </div>
  )
}
