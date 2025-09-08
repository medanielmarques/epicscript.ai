import { Mark } from "@tiptap/react"

export function LoadingMark() {
  return Mark.create({
    name: "loading",

    addAttributes() {
      return {
        class: {
          default: "opacity-50",
        },
      }
    },

    parseHTML() {
      return [
        {
          tag: "span.loading",
        },
      ]
    },

    renderHTML({ HTMLAttributes }) {
      return ["span", { class: HTMLAttributes.class }, 0]
    },
  })
}
