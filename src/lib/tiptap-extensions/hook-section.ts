import Hook from "@/lib/tiptap-extensions/hook"
import { Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

export const HookSection = Node.create({
  name: "hook-section",
  group: "block",
  content: "paragraph+",
  defining: true,

  addAttributes() {
    return {
      "data-epicscript": {
        default: "hook",
        rendered: true,
      },
      "data-status": {
        default: "clean",
        rendered: true,
      },
    }
  },

  parseHTML() {
    return [{ tag: 'section[data-epicscript="hook"]' }]
  },

  addNodeView() {
    return ReactNodeViewRenderer(Hook)
  },
})
