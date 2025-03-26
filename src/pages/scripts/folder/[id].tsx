import { Header } from "@/components/my-scripts/header"
import { ScriptsTable } from "@/components/my-scripts/scripts-table"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { api } from "@/utils/api"
import { ChevronRight, Folder, Loader2, PlusCircle } from "lucide-react"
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

  const {
    data: folderContent,
    isLoading,
    refetch: refetchFolderContent,
  } = api.folders.getFolderContent.useQuery(
    { folderId },
    { refetchOnWindowFocus: false },
  )

  const createScriptMutation = api.script.create.useMutation({
    onSuccess: (script) => router.push(`/editor/${script.id}`),
  })

  const createFolderMutation = api.folders.create.useMutation({
    onSuccess: () => {
      void refetchFolderContent()
    },
  })

  const utils = api.useContext()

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

          <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="w-full max-w-xl">
              <Input
                placeholder="Search scripts and folders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs sm:text-sm"
              />
            </div>

            <div className="flex w-full max-w-[366px] items-center gap-3 sm:max-w-[332px]">
              <Button
                variant="outline"
                onClick={handleCreateFolder}
                className="flex w-full max-w-full items-center gap-2 text-xs sm:max-w-40 sm:text-sm"
                disabled={createFolderMutation.isPending}
              >
                {createFolderMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Folder className={cn("h-5 w-5")} />
                )}
                New Folder
              </Button>
              <Button
                data-testid="create-script-button"
                onClick={handleCreateScript}
                className="flex w-full max-w-full items-center gap-2 text-xs sm:max-w-40 sm:text-sm"
                disabled={createScriptMutation.isPending}
              >
                {createScriptMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <PlusCircle className={cn("h-5 w-5")} />
                )}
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
            <p className="text-muted-foreground">Create your first script!</p>
          </div>
        ) : (
          <ScriptsTable
            items={filteredContent}
            onRefresh={refetchFolderContent}
          />
        )}
      </main>
    </div>
  )
}
