import { Header } from "@/components/my-scripts/header"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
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
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import {
  ChevronRight,
  Edit,
  Folder,
  NotebookPen,
  PlusCircle,
  Trash2,
} from "lucide-react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

type BreadcrumbItem = {
  id: string
  name: string
}

export default function ScriptsFoldersPage() {
  const router = useRouter()
  const folderId = (router.query.id as string) ?? "home"

  const [search, setSearch] = useState("")
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([])

  const { data: folderContent, isLoading } =
    api.folders.getFolderContent.useQuery(
      { folderId },
      { refetchOnWindowFocus: false },
    )

  const createScriptMutation = api.script.create.useMutation({
    onSuccess: (script) => router.push(`/editor/${script.id}`),
  })

  const updateScriptMutation = api.script.update.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const createFolderMutation = api.folders.create.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const updateFolderMutation = api.folders.update.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const deleteFolderMutation = api.folders.delete.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const deleteScriptMutation = api.script.delete.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const updateScriptStatusMutation = api.script.update.useMutation({
    onSuccess: () => {
      void utils.folders.getFolderContent.invalidate()
    },
  })

  const utils = api.useContext()

  const handleScriptClick = (scriptId: string) => {
    router.push(`/editor/${scriptId}`)
  }

  const handleCreateScript = () => {
    createScriptMutation.mutate({
      title: "New Script",
      folderId,
    })
  }

  const handleCreateFolder = () => {
    createFolderMutation.mutate({
      name: "New Folder",
      parentId: folderId,
    })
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

  const filteredContent = folderContent?.items?.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase()),
  )

  // Função para buscar o caminho da pasta atual até a raiz
  const fetchFolderPath = async (currentFolderId: string) => {
    const path: BreadcrumbItem[] = []
    let currentId = currentFolderId

    // Primeiro, busca a pasta atual
    const folderContent = await utils.folders.getFolderContent.fetch({
      folderId: currentId,
    })
    const currentFolder = folderContent.currentFolder

    if (currentFolder) {
      // Adiciona a pasta atual
      path.unshift({
        id: currentFolder.id,
        name: currentFolder.name ?? "",
      })

      // Busca os pais recursivamente
      let parentId = currentFolder.parentId
      while (parentId && parentId !== "home") {
        const parentContent = await utils.folders.getFolderContent.fetch({
          folderId: parentId,
        })
        const parentFolder = parentContent.currentFolder

        if (!parentFolder) break

        path.unshift({
          id: parentFolder.id,
          name: parentFolder.name ?? "",
        })

        parentId = parentFolder.parentId
      }
    }

    setBreadcrumbs(path)
  }

  useEffect(() => {
    if (folderId && folderId !== "home") {
      void fetchFolderPath(folderId)
    } else {
      setBreadcrumbs([])
    }
  }, [folderId])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto">
        <div className="mb-6 mt-4">
          <Breadcrumb className="mb-4 flex items-center gap-1">
            <BreadcrumbItem className="text-sm">
              <BreadcrumbLink
                onClick={() => router.push("/scripts/folder/home")}
                className={cn(
                  "cursor-pointer",
                  folderId === "home" ? "font-bold" : "text-muted-foreground",
                )}
              >
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>

            {breadcrumbs.map((item, index) => (
              <BreadcrumbItem
                className="flex items-center text-sm"
                key={item.id}
              >
                <ChevronRight className="h-3 w-3 text-muted-foreground" />
                <BreadcrumbLink
                  onClick={() => router.push(`/scripts/folder/${item.id}`)}
                  className={cn(
                    "cursor-pointer",
                    index === breadcrumbs.length - 1
                      ? "font-bold"
                      : "text-muted-foreground",
                  )}
                >
                  {item.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
            ))}
          </Breadcrumb>

          <div className="flex w-full items-center justify-between">
            <div>
              <Input
                placeholder="Search scripts and folders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-xl"
              />
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleCreateFolder}
                className="flex items-center gap-2"
              >
                <Folder className="h-5 w-5" />
                New Folder
              </Button>
              <Button
                data-testid="create-script-button"
                onClick={handleCreateScript}
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-5 w-5" />
                New Script
              </Button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : !filteredContent?.length ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              Create your first script!
              {/* TODO: Add a button to create a new script or folder here */}
            </p>
          </div>
        ) : (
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
                {filteredContent.map((item) => (
                  <TableRow key={item.id}>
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
                          handleRename(item.id, item.itemType, item.name ?? "")
                        }
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-8 w-8 p-0 hover:text-red-500"
                        onClick={() => handleDelete(item.id, item.itemType)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
    </div>
  )
}
