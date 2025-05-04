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
import { Edit, Folder, FolderInput, NotebookPen, Trash2 } from "lucide-react"
import Link from "next/link"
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

type ScriptsAndFoldersTableProps = {
  items: Item[]
  onRefresh: () => void
}

export function ScriptsAndFoldersTable({
  items,
  onRefresh,
}: ScriptsAndFoldersTableProps) {
  const router = useRouter()
  const folderId = (router.query.id as string) ?? "home"

  const updateScriptStatusMutation = api.script.update.useMutation({
    onSuccess: () => onRefresh(),
  })

  const handleStatusChange = (scriptId: string, status: string) => {
    updateScriptStatusMutation.mutate({ id: scriptId, status })
  }

  const folders = items.filter((item) => item.itemType === "folder")

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden sm:table-cell">Status</TableHead>
            <TableHead className="hidden md:table-cell">
              Last Modified
            </TableHead>
            <TableHead className="w-[100px]"></TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((item) => (
            <TableRowItem
              key={item.id}
              item={item}
              onStatusChange={handleStatusChange}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function TableRowItem({
  item,
  onStatusChange,
}: {
  item: Item
  onStatusChange: (id: string, status: string) => void
}) {
  return (
    <TableRow>
      {item.itemType === "folder" ? (
        <TableCell className={cn("!h-16 !max-h-16 cursor-pointer font-medium")}>
          <Link href={`/scripts/folder/${item.id}`}>
            <div className="flex items-center gap-2 sm:gap-4">
              <Folder className="size-[14px]" />
              <span className="truncate">{item.name}</span>
            </div>
          </Link>
        </TableCell>
      ) : (
        <TableCell>
          <Link href={`/editor/${item.id}`}>
            <div className="flex items-center gap-2 sm:gap-4">
              <NotebookPen className="size-[14px]" />
              <span className="truncate">{item.name}</span>
            </div>
          </Link>
        </TableCell>
      )}

      <StatusCell item={item} onStatusChange={onStatusChange} />

      <TableCell className="hidden md:table-cell">
        {item.updatedAt
          ? new Date(item.updatedAt).toLocaleDateString(navigator.language, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "-"}
      </TableCell>

      <ActionButtons item={item} />
    </TableRow>
  )
}

function StatusCell({
  item,
  onStatusChange,
}: {
  item: Item
  onStatusChange: (id: string, status: string) => void
}) {
  if (item.itemType !== "script")
    return <TableCell className="hidden sm:table-cell">-</TableCell>

  return (
    <TableCell className="hidden sm:table-cell">
      <Select
        defaultValue={item.status ?? "draft"}
        onValueChange={(value) => onStatusChange(item.id, value)}
      >
        <SelectTrigger
          className={cn(
            "w-[100px] border-none text-sm font-medium sm:w-[130px]",
            {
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
            },
          )}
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

function ActionButtons({ item }: { item: Item }) {
  return (
    <TableCell className="md:table-cell">
      <div className="flex items-center justify-end gap-2">
        {item.itemType === "script" && <MoveToFolderDialog script={item} />}

        <RenameDialog item={item} />

        <DeleteDialog item={item} />
      </div>
    </TableCell>
  )
}

function MoveToFolderDialog({ script }: { script: Item }) {
  const router = useRouter()
  const folderId = router.query.id as string

  const [isMoveToFolderDialogOpen, setIsMoveToFolderDialogOpen] =
    useState(false)
  const [selectedFolderId, setSelectedFolderId] = useState("")

  const { data: folderContent } = api.folders.getFolderContent.useQuery(
    { folderId: "home" },
    { refetchOnWindowFocus: false },
  )

  const { mutate: moveScriptToFolderMutation } =
    api.script.changeParentFolder.useMutation({
      onSuccess: (_data, variables) => {
        const newFolderId = variables.folderId
        router.push(`/scripts/folder/${newFolderId}`)
      },
    })

  const folders = folderContent?.items?.filter(
    (item) => item.itemType === "folder",
  )

  const foldersWithoutCurrent = folders?.filter(
    (folder) => folder.id !== folderId,
  )

  function getCurrentFolder() {
    if (folderId === "home") return "Home"

    const currentFolder = folders?.find((item) => item.id === folderId)

    return currentFolder?.name
  }

  return (
    <Dialog
      open={isMoveToFolderDialogOpen}
      onOpenChange={setIsMoveToFolderDialogOpen}
    >
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 w-8 p-0 hover:bg-accent-foreground/10 hover:text-accent-foreground dark:hover:bg-accent-foreground/20"
                data-testid="delete-button"
              >
                <FolderInput className="h-4 w-4" />
              </Button>
            </DialogTrigger>
          </TooltipTrigger>

          <TooltipContent>
            <p>Move to folder</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Move "{script.name}"</DialogTitle>

          <DialogDescription>
            Current location: {getCurrentFolder()}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          {folderId !== "home" && (
            <MoveToFolderDialogItem
              folder={{
                id: "home",
                name: "Home",
                itemType: "folder",
              }}
              onMoveToFolder={() =>
                moveScriptToFolderMutation({
                  scriptId: script.id,
                  folderId: "home",
                })
              }
            />
          )}

          {foldersWithoutCurrent?.map((folder) => (
            <div key={folder.id}>
              <div className="mx-auto mb-2 h-px w-full bg-border/75" />

              <MoveToFolderDialogItem
                folder={folder}
                selectedFolderId={selectedFolderId}
                setSelectedFolderId={setSelectedFolderId}
                onMoveToFolder={() =>
                  moveScriptToFolderMutation({
                    scriptId: script.id,
                    folderId: folder.id,
                  })
                }
              />
            </div>
          ))}
        </div>

        <DialogFooter className="mt-8">
          <Button
            variant="ghost"
            onClick={() => setIsMoveToFolderDialogOpen(false)}
          >
            Cancel
          </Button>

          <Button
            disabled={!selectedFolderId}
            onClick={() =>
              moveScriptToFolderMutation({
                scriptId: script.id,
                folderId: selectedFolderId,
              })
            }
          >
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function MoveToFolderDialogItem({
  folder,
  selectedFolderId,
  setSelectedFolderId,
  onMoveToFolder,
}: {
  folder: Item
  selectedFolderId: string
  setSelectedFolderId: (id: string) => void
  onMoveToFolder: () => void
}) {
  const [isHovering, setIsHovering] = useState(false)

  return (
    <div
      className={cn(
        "flex h-10 items-center justify-between gap-2",
        selectedFolderId === folder.id && "bg-accent-foreground/10",
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onClick={() => setSelectedFolderId(folder.id)}
    >
      <div className="flex items-center gap-2">
        <Folder className="size-[14px]" />
        <span className="truncate">{folder.name}</span>
      </div>

      {isHovering && (
        <Button
          variant="outline"
          className="h-8 px-3 py-0 text-sm"
          onClick={onMoveToFolder}
        >
          Move
        </Button>
      )}
    </div>
  )
}

function RenameDialog({ item }: { item: Item }) {
  const utils = api.useUtils()

  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false)
  const [newName, setNewName] = useState(item.name ?? "")

  function invalidateFolderContent() {
    void utils.folders.getFolderContent.invalidate()
  }

  const updateFolderMutation = api.folders.update.useMutation({
    onSuccess: () => {
      invalidateFolderContent()
      setIsRenameDialogOpen(false)
    },
  })

  const updateScriptMutation = api.script.update.useMutation({
    onSuccess: () => {
      invalidateFolderContent()
      setIsRenameDialogOpen(false)
    },
  })

  const isLoadingRename =
    updateFolderMutation.isPending || updateScriptMutation.isPending

  const handleRename = () => {
    if (!newName) return

    if (item.itemType === "folder") {
      updateFolderMutation.mutate({ id: item.id, name: newName })
    } else {
      updateScriptMutation.mutate({ id: item.id, title: newName })
    }
  }
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleRename()
  }

  return (
    <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setNewName(item.name ?? "")
                  setIsRenameDialogOpen(true)
                }}
                className="h-8 w-8 hover:bg-accent-foreground/10 hover:text-accent-foreground dark:hover:bg-accent-foreground/20"
                disabled={isLoadingRename}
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
            disabled={isLoadingRename}
          />
        </div>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => {
              setNewName(item.name ?? "")
              setIsRenameDialogOpen(false)
            }}
            disabled={isLoadingRename}
          >
            Cancel
          </Button>
          <Button
            onClick={() => void handleRename()}
            data-testid="confirm-rename-button"
            disabled={isLoadingRename}
            className="w-20"
          >
            {isLoadingRename ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              "Rename"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeleteDialog({ item }: { item: Item }) {
  const utils = api.useUtils()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  function invalidateFolderContent() {
    void utils.folders.getFolderContent.invalidate()
  }

  const deleteFolderMutation = api.folders.delete.useMutation({
    onSuccess: () => invalidateFolderContent(),
  })

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => invalidateFolderContent(),
  })

  const isLoadingDelete =
    deleteFolderMutation.isPending || deleteScriptMutation.isPending

  const handleDelete = () => {
    item.itemType === "folder"
      ? deleteFolderMutation.mutate(item)
      : deleteScriptMutation.mutate(item)
  }

  return (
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
              ? "This folder and all the scripts inside will be permanently deleted."
              : "This script will be permanently deleted."}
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
            disabled={isLoadingDelete}
          >
            {isLoadingDelete ? (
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
