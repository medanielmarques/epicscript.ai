import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { api } from "@/utils/api"
import { Trash2 } from "lucide-react"
import * as React from "react"

export function DeleteScriptDialog({ scriptId }: { scriptId: string }) {
  const utils = api.useUtils()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false)

  function invalidateScriptContent() {
    void utils.script.getAll.invalidate()
  }

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => invalidateScriptContent(),
  })

  function handleDelete() {
    deleteScriptMutation.mutate({ id: scriptId })
  }

  return (
    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>

          <DialogDescription>
            This script will be permanently deleted.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="destructive"
            onClick={handleDelete}
            className="w-20"
            data-testid="confirm-delete-button"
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
  )
}
