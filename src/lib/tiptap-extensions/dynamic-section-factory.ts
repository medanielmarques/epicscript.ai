import { createScriptSectionNode } from "@/lib/tiptap-extensions/create-script-section-node"
import { Node } from "@tiptap/react"

/**
 * Cria uma extensão de seção dinamicamente a partir do nome
 */
function createDynamicSectionExtension(sectionName: string): Node {
  if (DEFAULT_SECTIONS.includes(sectionName)) {
    return createScriptSectionNode({
      sectionName,
      includeRemoveButton: false,
      preventDeletion: true,
    })
  }

  return createScriptSectionNode({
    sectionName,
    includeRemoveButton: true,
    preventDeletion: false,
  })
}

/**
 * Cria múltiplas extensões de seções dinamicamente
 */
export function createDynamicSectionsExtensions(
  sectionNames: string[],
): Node[] {
  return sectionNames.map(createDynamicSectionExtension)
}

const DEFAULT_SECTIONS = ["hook", "conclusion"]

/**
 * Gera o HTML inicial para uma seção
 */
export function generateSectionHTML(
  sectionName: string,
  placeholder?: string,
): string {
  const defaultPlaceholder = `Digite o conteúdo da seção ${sectionName}...`
  return `<${sectionName}-script-section-node><p>${placeholder || defaultPlaceholder}</p></${sectionName}-script-section-node>`
}

export function combineAndDeduplicateSections(
  customSections: string[] = [],
): string[] {
  const allSections = [...DEFAULT_SECTIONS, ...customSections]
  return [...new Set(allSections)] // Remove duplicatas
}
