import { Node, mergeAttributes } from "@tiptap/react"

export const OutlineSection = Node.create({
  name: "outline-section",

  content: "paragraph+",
  group: "block",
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
    return [
      {
        tag: 'section[data-epicscript="outline"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "section",
      mergeAttributes(HTMLAttributes, {
        class: "relative pt-6 mb-4",
      }),
      [
        "div",
        {
          class: "absolute top-0 left-0 w-full flex items-center justify-start",
        },
        [
          "div",
          {
            class: "flex items-center gap-2 text-xs text-gray-400",
          },
          [
            "div",
            {
              class: "w-[20%] border-t border-gray-300",
            },
          ],
          "Outline",
        ],
      ],
      ["div", {}, 0],
    ]
  },
})
