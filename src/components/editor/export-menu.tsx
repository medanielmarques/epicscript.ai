import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type Editor } from "@tiptap/react"
import { Download, File, FileText, FileType } from "lucide-react"
import dynamic from "next/dynamic"

// Importar dinamicamente os helpers de exportação
const exportHelpers = {
  pdf: () => import("@/utils/export/pdf").then((mod) => mod.exportToPdf),
  docx: () => import("@/utils/export/docx").then((mod) => mod.exportToDocx),
  txt: () => import("@/utils/export/txt").then((mod) => mod.exportToTxt),
}

type ExportMenuProps = {
  editor: Editor | null
  title: string
}

export function ExportMenu({ editor, title }: ExportMenuProps) {
  const handleExport = async (format: "pdf" | "docx" | "txt") => {
    if (!editor) return

    const content = editor.getText()
    const exportFn = await exportHelpers[format]()
    await exportFn(content, title)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button data-testid="export-menu-trigger" variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          data-testid="export-menu-item-pdf"
          onClick={() => handleExport("pdf")}
        >
          <File className="mr-2 h-4 w-4" />
          Export as PDF
        </DropdownMenuItem>
        <DropdownMenuItem
          data-testid="export-menu-item-docx"
          onClick={() => handleExport("docx")}
        >
          <FileText className="mr-2 h-4 w-4" />
          Export as DOCX
        </DropdownMenuItem>
        <DropdownMenuItem
          data-testid="export-menu-item-txt"
          onClick={() => handleExport("txt")}
        >
          <FileType className="mr-2 h-4 w-4" />
          Export as TXT
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
