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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import { Edit, Folder, NotebookPen, Trash2 } from "lucide-react"
import { useRouter } from "next/router"
import { useState } from "react"

type ItemType = "folder" | "script"

type Item = {
  id: string
  name: string | null
  itemType: ItemType
  status?: string | null
  updatedAt?: Date | null
}

type ScriptsTableProps = {
  items: Item[]
  onRefresh: () => void
}

export function ScriptsTable({ items, onRefresh }: ScriptsTableProps) {
  const router = useRouter()
  const folderId = (router.query.id as string) ?? "home"

  const updateScriptStatusMutation = api.script.update.useMutation({
    onSuccess: () => onRefresh(),
  })

  const changeScriptParentFolderMutation =
    api.script.changeParentFolder.useMutation({
      onSuccess: () => onRefresh(),
    })

  const changeFolderParentFolderMutation =
    api.folders.changeParentFolder.useMutation({
      onSuccess: () => onRefresh(),
    })

  const updateFolderMutation = api.folders.update.useMutation({
    onSuccess: () => onRefresh(),
  })

  const updateScriptMutation = api.script.update.useMutation({
    onSuccess: () => onRefresh(),
  })

  const deleteFolderMutation = api.folders.delete.useMutation({
    onSuccess: () => onRefresh(),
  })

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => onRefresh(),
  })

  const handleItemClick = (id: string, type: ItemType) => {
    if (type === "script") {
      router.push(`/editor/${id}`)
    } else {
      router.push(`/scripts/folder/${id}`)
    }
  }

  const handleRename = (id: string, type: ItemType, newName: string) => {
    if (type === "folder") {
      updateFolderMutation.mutate({ id, name: newName })
    } else {
      updateScriptMutation.mutate({ id, title: newName })
    }
  }

  const handleDelete = async (id: string, type: ItemType) => {
    if (type === "folder") {
      await deleteFolderMutation.mutateAsync({ id })
    } else {
      await deleteScriptMutation.mutateAsync({ id })
    }
  }

  const handleStatusChange = (scriptId: string, status: string) => {
    updateScriptStatusMutation.mutate({ id: scriptId, status })
  }

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const { draggableId, destination, source } = result
    const destinationFolderId =
      destination.droppableId === "home" ? null : destination.droppableId

    if (destinationFolderId === source.droppableId) return

    const item = items.find((item) => item.id === draggableId)
    if (!item) return

    const destinationItem = items.find(
      (item) => item.id === destinationFolderId,
    )
    if (
      destinationFolderId &&
      (destinationItem?.itemType === "script" ||
        draggableId === destinationFolderId)
    )
      return

    if (item.itemType === "script") {
      changeScriptParentFolderMutation.mutate({
        scriptId: draggableId,
        folderId: destinationFolderId,
      })
    } else {
      if (destinationFolderId && destinationItem?.itemType === "folder") {
        changeFolderParentFolderMutation.mutate({
          folderId: draggableId,
          parentFolderId: destinationFolderId,
        })
      }
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId={folderId} mode="standard" isDropDisabled>
        {(droppableProvided, droppableSnapshot) => (
          <div
            ref={droppableProvided.innerRef}
            {...droppableProvided.droppableProps}
          >
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRowItem
                      key={item.id}
                      item={item}
                      index={index}
                      onStatusChange={handleStatusChange}
                      onRename={handleRename}
                      onDelete={handleDelete}
                      onItemClick={handleItemClick}
                    />
                  ))}
                  {droppableProvided.placeholder}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}

function StatusCell({
  item,
  onStatusChange,
}: {
  item: Item
  onStatusChange: (id: string, status: string) => void
}) {
  if (item.itemType !== "script") return <TableCell>-</TableCell>

  return (
    <TableCell>
      <Select
        defaultValue={item.status ?? "draft"}
        onValueChange={(value) => onStatusChange(item.id, value)}
      >
        <SelectTrigger
          className={cn("w-[130px] border-none text-sm font-medium", {
            "bg-gray-500/10 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400":
              item.status === "draft",
            "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400":
              item.status === "reviewed",
            "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400":
              item.status === "finished",
            "bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400":
              item.status === "recorded",
            "bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400":
              item.status === "edited",
            "bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-400":
              item.status === "published",
          })}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="draft"
            className="text-gray-600 dark:text-gray-400"
          >
            Draft
          </SelectItem>
          <SelectItem
            value="reviewed"
            className="text-blue-600 dark:text-blue-400"
          >
            Reviewed
          </SelectItem>
          <SelectItem
            value="finished"
            className="text-green-600 dark:text-green-400"
          >
            Finished
          </SelectItem>
          <SelectItem
            value="recorded"
            className="text-purple-600 dark:text-purple-400"
          >
            Recorded
          </SelectItem>
          <SelectItem
            value="edited"
            className="text-orange-600 dark:text-orange-400"
          >
            Edited
          </SelectItem>
          <SelectItem
            value="published"
            className="text-teal-600 dark:text-teal-400"
          >
            Published
          </SelectItem>
        </SelectContent>
      </Select>
    </TableCell>
  )
}

function ActionButtons({
  item,
  onRename,
  onDelete,
}: {
  item: Item
  onRename: (id: string, type: ItemType, name: string) => void
  onDelete: (id: string, type: ItemType) => void
}) {
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [newName, setNewName] = useState(item.name ?? "")

  const handleRename = () => {
    if (newName.trim()) {
      onRename(item.id, item.itemType, newName)
      setIsRenameDialogOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleRename()
    }
  }

  return (
    <TableCell>
      <div className="flex items-center gap-2">
        <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-8 w-8 p-0 hover:bg-secondary"
                    onClick={() => setNewName(item.name ?? "")}
                    data-testid="rename-button"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>Rename</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Rename {item.itemType === "folder" ? "folder" : "script"}
              </DialogTitle>
              <DialogDescription>
                Enter a new name for this {item.itemType}.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                placeholder={
                  item.itemType === "folder" ? "Folder name" : "Script name"
                }
                data-testid="rename-input"
              />
            </div>
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => {
                  setNewName(item.name ?? "")
                  setIsRenameDialogOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRename}
                data-testid="confirm-rename-button"
              >
                Rename
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
                    data-testid="delete-button"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you sure?</DialogTitle>
              <DialogDescription>
                {item.itemType === "folder"
                  ? "This folder and all its contents will be permanently deleted."
                  : "This script will be permanently deleted."}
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
                variant="destructive"
                onClick={() => {
                  onDelete(item.id, item.itemType)
                  setIsDeleteDialogOpen(false)
                }}
                data-testid="confirm-delete-button"
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TableCell>
  )
}

function TableRowItem({
  item,
  index,
  onStatusChange,
  onRename,
  onDelete,
  onItemClick,
}: {
  item: Item
  index: number
  onStatusChange: (id: string, status: string) => void
  onRename: (id: string, type: ItemType, name: string) => void
  onDelete: (id: string, type: ItemType) => void
  onItemClick: (id: string, type: ItemType) => void
}) {
  return (
    <Draggable key={item.id} draggableId={item.id} index={index}>
      {(provided, snapshot) => (
        <TableRow
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            snapshot.isDragging &&
              "!h-16 !max-h-16 items-center justify-between",
          )}
        >
          {item.itemType === "folder" ? (
            <Droppable droppableId={item.id}>
              {(droppableProvided, droppableSnapshot) => (
                <TableCell
                  ref={droppableProvided.innerRef}
                  {...droppableProvided.droppableProps}
                  className={cn(
                    "!h-16 !max-h-16 cursor-pointer font-medium",
                    droppableSnapshot.isDraggingOver &&
                      "!h-16 !max-h-16 bg-gray-100 dark:bg-neutral-800",
                  )}
                  onClick={() => onItemClick(item.id, item.itemType)}
                >
                  {droppableProvided.placeholder}
                  <div className="flex items-center gap-4">
                    <Folder className="size-[14px]" />
                    {item.name}
                  </div>
                </TableCell>
              )}
            </Droppable>
          ) : (
            <TableCell onClick={() => onItemClick(item.id, item.itemType)}>
              <div className="flex items-center gap-4">
                <NotebookPen className="size-[14px]" />
                {item.name}
              </div>
            </TableCell>
          )}

          <StatusCell item={item} onStatusChange={onStatusChange} />

          <TableCell>
            {item.updatedAt
              ? new Date(item.updatedAt).toLocaleDateString(
                  navigator.language,
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  },
                )
              : "-"}
          </TableCell>

          <ActionButtons item={item} onRename={onRename} onDelete={onDelete} />
        </TableRow>
      )}
    </Draggable>
  )
}
