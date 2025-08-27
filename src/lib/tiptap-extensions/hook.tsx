import { Button } from "@/components/ui/button"
import { NodeViewContent, NodeViewWrapper } from "@tiptap/react"
import { XIcon } from "lucide-react"

export default function Hook(props: any) {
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
    <NodeViewWrapper
      as="section"
      data-epicscript="hook"
      data-status={node.attrs["data-status"]}
      className="group relative mb-4 border border-transparent pt-6 hover:border-red-200"
    >
      <div className="absolute -top-5 right-0 opacity-0 transition group-hover:opacity-100">
        <button
          className="px-2 py-1 text-xs text-red-400 hover:text-red-600"
          onClick={removeSection}
        >
          ❌ remover
        </button>
      </div>

      <div className="mb-1 flex items-center gap-2 pl-1 text-xs text-gray-400">
        <div className="w-[20%] border-t border-gray-300" />
        Hook
      </div>

      <div className="[&>p:first-of-type]:mt-0">
        <NodeViewContent />
      </div>
    </NodeViewWrapper>
  )
}
