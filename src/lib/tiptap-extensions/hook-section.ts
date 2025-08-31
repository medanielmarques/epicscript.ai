import Hook from "@/lib/tiptap-extensions/hook"
import { Node, mergeAttributes } from "@tiptap/core"
import { Node as ProseMirrorNode } from "@tiptap/pm/model"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { EditorState, Transaction } from "@tiptap/pm/state"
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

  addGlobalAttributes() {
    return [
      {
        types: ["hookSection"],
        attributes: {
          "data-undeletable": {
            default: "true",
          },
        },
      },
    ]
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("preventHookDeletion"),
        filterTransaction: (transaction: Transaction, state: EditorState) => {
          let result = true // true for keep, false for stop transaction
          const replaceSteps: number[] = []

          transaction.steps.forEach((step: any, index: number) => {
            if (step.jsonID === "replace") {
              replaceSteps.push(index)
            }
          })

          replaceSteps.forEach((index: number) => {
            const map = transaction.mapping.maps[index]
            if (map) {
              // Get the range that was modified by checking the step
              const step = transaction.steps[index] as any
              if (step && step.from !== undefined && step.to !== undefined) {
                state.doc.nodesBetween(
                  step.from,
                  step.to,
                  (node: ProseMirrorNode) => {
                    if (node.type.name === "hookSection") {
                      result = false
                      return false // stop iteration
                    }
                  },
                )
              }
            }
          })

          return result
        },
      }),
    ]
  },
})
