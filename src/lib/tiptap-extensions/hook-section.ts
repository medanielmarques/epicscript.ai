import Hook from "@/lib/tiptap-extensions/hook"
import { Node, mergeAttributes } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

export const HookSection = Node.create({
  name: "hookSection",
  group: "block",
  atom: true,

  parseHTML() {
    return [{ tag: "hook-section" }]
  },

  renderHTML({ HTMLAttributes }) {
    return ["hook-section", mergeAttributes(HTMLAttributes)]
  },

  addNodeView() {
    return ReactNodeViewRenderer(Hook)
  },
})
