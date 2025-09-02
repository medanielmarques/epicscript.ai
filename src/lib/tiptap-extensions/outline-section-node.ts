import Outline from "@/lib/tiptap-extensions/outline"
import { Node, mergeAttributes } from "@tiptap/core"
import { Node as ProseMirrorNode } from "@tiptap/pm/model"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { EditorState, Transaction } from "@tiptap/pm/state"
import { ReactNodeViewRenderer } from "@tiptap/react"

export const OutlineSectionNode = Node.create({
  name: "outlineSectionNode",
  group: "block",
  atom: true,

  parseHTML() {
    return [{ tag: "outline-section-node" }]
  },

  renderHTML({ HTMLAttributes }) {
    return ["outline-section-node", mergeAttributes(HTMLAttributes)]
  },

  addNodeView() {
    return ReactNodeViewRenderer(Outline)
  },

  addGlobalAttributes() {
    return [
      {
        types: ["outlineSectionNode"],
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
      // Plugin para prevenir deleção
      new Plugin({
        key: new PluginKey("preventOutlineSectionNodeDeletion"),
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
                    if (node.type.name === "outlineSectionNode") {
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
      // Plugin para prevenir duplicação
      new Plugin({
        key: new PluginKey("preventOutlineSectionNodeDuplication"),
        filterTransaction: (transaction: Transaction, state: EditorState) => {
          let result = true // true for keep, false for stop transaction

          transaction.steps.forEach((step: any) => {
            if (step.jsonID === "replace" && step.slice) {
              // Verifica se estamos inserindo um novo nó
              const slice = step.slice
              if (slice.content && slice.content.content) {
                slice.content.content.forEach((node: ProseMirrorNode) => {
                  if (node.type.name === "outlineSectionNode") {
                    // Verifica se já existe um nó do mesmo tipo no documento
                    let nodeExists = false
                    state.doc.descendants((existingNode: ProseMirrorNode) => {
                      if (existingNode.type.name === "outlineSectionNode") {
                        nodeExists = true
                        return false // stop iteration
                      }
                    })

                    if (nodeExists) {
                      result = false
                    }
                  }
                })
              }
            }
          })

          return result
        },
      }),
    ]
  },
})
