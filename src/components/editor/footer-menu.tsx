import { TextFormattingButtons } from "@/components/editor/text-formatting-buttons"
import { TextStyleSelector } from "@/components/editor/text-style-selector"

export function FooterMenu() {
  return (
    <div className="border-t bg-background">
      <div className="px-2 py-2 sm:px-6">
        <div className="flex items-center justify-between">
          <TextStyleSelector />
          <TextFormattingButtons />
        </div>
      </div>
    </div>
  )
}
