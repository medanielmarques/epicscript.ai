import { Button } from "@/components/ui/button"
import { NodeViewContent, NodeViewWrapper } from "@tiptap/react"
import { XIcon } from "lucide-react"

export default function Outline(props: any) {
  const { editor, getPos, node } = props

  const removeSection = () => {
    const pos = getPos()
    const size = node.nodeSize

    editor
      .chain()
      .deleteRange({ from: pos, to: pos + size })
      .focus()
      .run()
  }

  return (
    <NodeViewWrapper className="outline-section-node group relative mb-4 border-transparent hover:border-red-200">
      <div className="absolute -top-5 right-0 opacity-0 transition group-hover:opacity-100">
        <Button
          size="sm"
          variant="ghost"
          className="py-1 text-xs text-red-400 hover:text-red-600"
          onClick={removeSection}
        >
          <XIcon className="h-4 w-4" /> remover
        </Button>
      </div>

      <div className="mb-[-16px] flex items-center gap-2 text-xs text-gray-400">
        Outline
      </div>

      <NodeViewContent />
    </NodeViewWrapper>
  )
}
