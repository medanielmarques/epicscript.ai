import { Button } from "@/components/ui/button"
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
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import { Edit, Folder, NotebookPen, Trash2 } from "lucide-react"
import { useRouter } from "next/router"

type Item = {
  id: string
  name: string | null
  itemType: "folder" | "script"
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
    onSuccess: () => {
      onRefresh()
    },
  })

  const moveScriptMutation = api.script.move.useMutation({
    onSuccess: () => {
      onRefresh()
    },
  })

  const updateFolderMutation = api.folders.update.useMutation({
    onSuccess: () => {
      onRefresh()
    },
  })

  const updateScriptMutation = api.script.update.useMutation({
    onSuccess: () => {
      onRefresh()
    },
  })

  const deleteFolderMutation = api.folders.delete.useMutation({
    onSuccess: () => {
      onRefresh()
    },
  })

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => {
      onRefresh()
    },
  })

  const handleScriptClick = (scriptId: string) => {
    router.push(`/editor/${scriptId}`)
  }

  const handleRename = (
    id: string,
    type: "folder" | "script",
    currentName: string,
  ) => {
    const newName = window.prompt("Enter new name", currentName)
    if (!newName) return

    if (type === "folder") {
      updateFolderMutation.mutate({
        id,
        name: newName,
      })
    } else {
      updateScriptMutation.mutate({
        id,
        title: newName,
      })
    }
  }

  const handleDelete = async (id: string, type: "folder" | "script") => {
    if (!window.confirm("Are you sure you want to delete this item?")) return

    if (type === "folder") {
      await deleteFolderMutation.mutateAsync({
        id,
      })
    } else {
      await deleteScriptMutation.mutateAsync({
        id,
      })
    }
  }

  const handleStatusChange = (scriptId: string, status: string) => {
    updateScriptStatusMutation.mutate({
      id: scriptId,
      status,
    })
  }

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const { draggableId, destination } = result
    const destinationFolderId =
      destination.droppableId === "home" ? null : destination.droppableId

    moveScriptMutation.mutate({
      scriptId: draggableId,
      folderId: destinationFolderId,
    })
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId={folderId}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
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
                    <Draggable
                      key={item.id}
                      draggableId={item.id}
                      index={index}
                      isDragDisabled={item.itemType === "folder"}
                    >
                      {(provided) => (
                        <TableRow
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <TableCell
                            className="cursor-pointer font-medium"
                            onClick={() =>
                              item.itemType === "script"
                                ? handleScriptClick(item.id)
                                : router.push(`/scripts/folder/${item.id}`)
                            }
                          >
                            <div className="flex items-center gap-4">
                              {item.itemType === "folder" ? (
                                <Folder className="size-[14px]" />
                              ) : (
                                <NotebookPen className="size-[14px]" />
                              )}
                              {item.name}
                            </div>
                          </TableCell>

                          <TableCell>
                            {item.itemType === "script" ? (
                              <Select
                                defaultValue={item.status ?? "draft"}
                                onValueChange={(value) =>
                                  handleStatusChange(item.id, value)
                                }
                              >
                                <SelectTrigger
                                  className={cn(
                                    "w-[130px] border-none bg-secondary/50 text-sm font-medium",
                                    {
                                      "bg-secondary/20 text-muted-foreground":
                                        item.status === "draft",
                                      "bg-blue-500/10 text-blue-600":
                                        item.status === "reviewed",
                                      "bg-green-500/10 text-green-600":
                                        item.status === "finished",
                                      "bg-purple-500/10 text-purple-600":
                                        item.status === "recorded",
                                      "bg-orange-500/10 text-orange-600":
                                        item.status === "edited",
                                      "bg-teal-500/10 text-teal-600":
                                        item.status === "published",
                                    },
                                  )}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem
                                    value="draft"
                                    className="text-muted-foreground"
                                  >
                                    Draft
                                  </SelectItem>
                                  <SelectItem
                                    value="reviewed"
                                    className="text-blue-600"
                                  >
                                    Reviewed
                                  </SelectItem>
                                  <SelectItem
                                    value="finished"
                                    className="text-green-600"
                                  >
                                    Finished
                                  </SelectItem>
                                  <SelectItem
                                    value="recorded"
                                    className="text-purple-600"
                                  >
                                    Recorded
                                  </SelectItem>
                                  <SelectItem
                                    value="edited"
                                    className="text-orange-600"
                                  >
                                    Edited
                                  </SelectItem>
                                  <SelectItem
                                    value="published"
                                    className="text-teal-600"
                                  >
                                    Published
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              "-"
                            )}
                          </TableCell>

                          <TableCell>
                            {item.updatedAt
                              ? new Date(item.updatedAt).toLocaleDateString()
                              : "-"}
                          </TableCell>

                          <TableCell className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() =>
                                handleRename(
                                  item.id,
                                  item.itemType,
                                  item.name ?? "",
                                )
                              }
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0 hover:text-red-500"
                              onClick={() =>
                                handleDelete(item.id, item.itemType)
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}
