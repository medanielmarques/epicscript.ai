import { createScriptSectionNode } from "@/lib/tiptap-extensions/create-script-section-node"
import { Node } from "@tiptap/react"

/**
 * Cria uma extensão de seção dinamicamente a partir do nome
 */
export function createDynamicSectionExtension(sectionName: string): Node {
  return createScriptSectionNode({
    sectionName,
    includeRemoveButton: true, // Todas as seções customizadas são editáveis
    preventDeletion: false,
    preventDuplicates: true,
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

/**
 * Seções padrão do sistema
 */
export const DEFAULT_SECTIONS = ["hook", "conclusion"]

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

/**
 * Combina seções padrão com customizadas e remove duplicatas
 */
export function combineAndDeduplicateSections(
  customSections: string[] = [],
): string[] {
  const allSections = [...DEFAULT_SECTIONS, ...customSections]
  return [...new Set(allSections)] // Remove duplicatas
}
