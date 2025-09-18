import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { Copy, Download, File, FileText, FileType } from "lucide-react"

// Importar dinamicamente os helpers de exportação
const exportHelpers = {
  pdf: () => import("@/utils/export/pdf").then((mod) => mod.exportToPdf),
  docx: () => import("@/utils/export/docx").then((mod) => mod.exportToDocx),
  txt: () => import("@/utils/export/txt").then((mod) => mod.exportToTxt),
}

type ExportMenuProps = {
  title: string
}

export function ExportMenu({ title }: ExportMenuProps) {
  const { editor } = useScriptEditorContext()

  const { toast } = useToast()

  const handleExport = async (format: "pdf" | "docx" | "txt" | "copy") => {
    if (!editor) return

    const content = editor.getText()

    if (format === "copy") {
      navigator.clipboard.writeText(content)
      toast({
        title: "Copied to clipboard",
        duration: 2000,
        className: "bg-green-500 text-white text-xl font-bold h-12 w-48",
      })
      return
    }

    const exportFn = await exportHelpers[format]()
    await exportFn(content, title)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button data-testid="export-menu-trigger" variant="ghost" size="icon">
          <Download className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem
          className="cursor-pointer"
          data-testid="export-menu-item-pdf"
          onClick={() => handleExport("pdf")}
        >
          <File className="mr-2 h-4 w-4" />
          PDF (.pdf)
        </DropdownMenuItem>

        <DropdownMenuItem
          className="cursor-pointer"
          data-testid="export-menu-item-docx"
          onClick={() => handleExport("docx")}
        >
          <FileText className="mr-2 h-4 w-4" />
          Word (.docx)
        </DropdownMenuItem>

        <DropdownMenuItem
          className="cursor-pointer"
          data-testid="export-menu-item-txt"
          onClick={() => handleExport("txt")}
        >
          <FileType className="mr-2 h-4 w-4" />
          Text (.txt)
        </DropdownMenuItem>

        <DropdownMenuItem
          className="cursor-pointer"
          data-testid="export-menu-item-copy"
          onClick={() => handleExport("copy")}
        >
          <Copy className="mr-2 h-4 w-4" />
          Copy to clipboard
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
