import { ScriptSectionComponent } from "@/lib/tiptap-extensions/script-section-component"
import { Node, mergeAttributes } from "@tiptap/core"
import { Node as ProseMirrorNode } from "@tiptap/pm/model"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { EditorState, Transaction } from "@tiptap/pm/state"
import { ReactNodeViewRenderer } from "@tiptap/react"

type CreateScriptSectionNodeOptions = {
  sectionName: string
  className?: string
  preventDeletion?: boolean
  preventDuplicates?: boolean
  includeRemoveButton?: boolean
}

export function createScriptSectionNode({
  sectionName,
  className = "",
  preventDeletion = true,
  preventDuplicates = true,
  includeRemoveButton,
}: CreateScriptSectionNodeOptions) {
  const nodeName = `${sectionName}script-section-node`
  const tagName = `${sectionName}-script-section-node`

  return Node.create({
    name: nodeName,
    group: "block",
    atom: true,

    parseHTML() {
      return [{ tag: tagName }]
    },

    renderHTML({ HTMLAttributes }) {
      return [tagName, mergeAttributes(HTMLAttributes)]
    },

    addNodeView() {
      return ReactNodeViewRenderer((props: any) =>
        ScriptSectionComponent({
          ...props,
          sectionName,
          className,
          includeRemoveButton,
        }),
      )
    },

    addGlobalAttributes() {
      return [
        {
          types: [nodeName],
          attributes: {
            "data-undeletable": {
              default: preventDeletion ? "true" : "false",
            },
          },
        },
      ]
    },

    addProseMirrorPlugins() {
      const plugins = []

      // Plugin para prevenir deleção
      if (preventDeletion) {
        plugins.push(
          new Plugin({
            key: new PluginKey(
              `prevent${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}SectionNodeDeletion`,
            ),
            filterTransaction: (
              transaction: Transaction,
              state: EditorState,
            ) => {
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
                  if (
                    step &&
                    step.from !== undefined &&
                    step.to !== undefined
                  ) {
                    state.doc.nodesBetween(
                      step.from,
                      step.to,
                      (node: ProseMirrorNode) => {
                        if (node.type.name === nodeName) {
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
        )
      }

      // Plugin para prevenir duplicação
      if (preventDuplicates) {
        plugins.push(
          new Plugin({
            key: new PluginKey(
              `prevent${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}SectionNodeDuplication`,
            ),
            filterTransaction: (
              transaction: Transaction,
              state: EditorState,
            ) => {
              let result = true // true for keep, false for stop transaction

              transaction.steps.forEach((step: any) => {
                if (step.jsonID === "replace" && step.slice) {
                  // Verifica se estamos inserindo um novo nó
                  const slice = step.slice
                  if (slice.content && slice.content.content) {
                    slice.content.content.forEach((node: ProseMirrorNode) => {
                      if (node.type.name === nodeName) {
                        // Verifica se já existe um nó do mesmo tipo no documento
                        let nodeExists = false
                        state.doc.descendants(
                          (existingNode: ProseMirrorNode) => {
                            if (existingNode.type.name === nodeName) {
                              nodeExists = true
                              return false // stop iteration
                            }
                          },
                        )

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
        )
      }

      return plugins
    },
  })
}
