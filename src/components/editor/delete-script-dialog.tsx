import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSidebar } from "@/components/ui/sidebar"
import { api } from "@/utils/api"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import * as React from "react"

import { RenameScriptDialog } from "./rename-script-dialog"

type ScriptActionsMenuProps = {
  scriptId: string
  scriptTitle: string | null
}

export function ScriptActionsMenu({
  scriptId,
  scriptTitle,
}: ScriptActionsMenuProps) {
  const { isMobile } = useSidebar()
  const utils = api.useUtils()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false)
  const [isRenameDialogOpen, setIsRenameDialogOpen] = React.useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false)

  function invalidateScriptContent() {
    void utils.script.getAll.invalidate()
  }

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => {
      invalidateScriptContent()
      setIsDeleteDialogOpen(false)
    },
  })

  function handleDelete() {
    deleteScriptMutation.mutate({ id: scriptId })
  }

  function handleDeleteClick() {
    setIsDropdownOpen(false)
    // Small delay to ensure dropdown closes before dialog opens
    setTimeout(() => {
      setIsDeleteDialogOpen(true)
    }, 0)
  }

  function handleRenameClick() {
    setIsDropdownOpen(false)
    // Small delay to ensure dropdown closes before dialog opens
    setTimeout(() => {
      setIsRenameDialogOpen(true)
    }, 0)
  }

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <MoreHorizontal className="ml-auto opacity-0 transition-opacity group-hover/item:opacity-100" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={isMobile ? "bottom" : "right"}
          align={isMobile ? "end" : "start"}
          className="rounded-lg"
        >
          <DropdownMenuItem onSelect={handleRenameClick}>
            <Pencil className="h-4 w-4" />
            Rename
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={handleDeleteClick}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <RenameScriptDialog
        scriptId={scriptId}
        currentTitle={scriptTitle}
        open={isRenameDialogOpen}
        onOpenChange={setIsRenameDialogOpen}
      />

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>

            <DialogDescription>
              This script will be permanently deleted.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>

            <Button
              variant="outline"
              onClick={handleDelete}
              className="w-20 border border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={deleteScriptMutation.isPending}
            >
              {deleteScriptMutation.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
