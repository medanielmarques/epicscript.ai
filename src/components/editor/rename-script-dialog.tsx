import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/utils/api"
import * as React from "react"

type RenameScriptDialogProps = {
  scriptId: string
  currentTitle: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RenameScriptDialog({
  scriptId,
  currentTitle,
  open,
  onOpenChange,
}: RenameScriptDialogProps) {
  const utils = api.useUtils()
  const [title, setTitle] = React.useState(currentTitle ?? "")

  // Reset title when dialog opens
  React.useEffect(() => {
    if (open) {
      setTitle(currentTitle ?? "")
    }
  }, [open, currentTitle])

  const updateScriptMutation = api.script.update.useMutation({
    onSuccess: () => {
      void utils.script.getAll.invalidate()
      onOpenChange(false)
    },
  })

  function handleRename(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    updateScriptMutation.mutate({
      id: scriptId,
      title: title.trim(),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleRename}>
          <DialogHeader>
            <DialogTitle>Rename Script</DialogTitle>
            <DialogDescription>
              Enter a new name for your script.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4">
            <Label htmlFor="title" className="sr-only">
              Script Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter script title"
              autoFocus
              disabled={updateScriptMutation.isPending}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={updateScriptMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={updateScriptMutation.isPending || !title.trim()}
              className="w-20"
            >
              {updateScriptMutation.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                "Rename"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
