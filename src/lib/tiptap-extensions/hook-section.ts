import Hook from "@/lib/tiptap-extensions/hook"
import { Node, mergeAttributes } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

export const HookSection = Node.create({
  name: "hookSection",
  group: "block",
  // content: "paragraph+",
  // defining: true,
  atom: true,

  // addAttributes() {
  //   return {
  //     "data-epicscript": {
  //       default: "hook",
  //       rendered: true,
  //     },
  //     "data-status": {
  //       default: "clean",
  //       rendered: true,
  //     },
  //   }
  // },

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
