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

          <div className="flex gap-4 text-xs text-muted-foreground">
            <div className="flex flex-col gap-1">
              <p>1000 words</p>
              <p>Reading grade: 10</p>
            </div>

            <div className="flex flex-col gap-1">
              <p>Speaking time: 10 minutes</p>
              <p>Readability: 10</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
