import { MetaTags } from "@/components/meta-tags"
import { Header } from "@/components/my-scripts/header"
import { ScriptsAndFoldersTable } from "@/components/my-scripts/scripts-table"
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
import Link from "next/link"
import { useRouter } from "next/router"
import { useState } from "react"

type BreadcrumbItem = {
  id: string
  name: string
}

export default function ScriptsFoldersPage() {
  const cancelSubscription = api.subscription.cancel.useMutation({
    onSuccess: (data) => {
      console.log(data)
    },
  })

  const router = useRouter()
  const folderId = (router.query.id as string) ?? "home"

  const [search, setSearch] = useState("")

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

  const handleCreateScript = () => {
    const scripts = folderContent?.items
      ?.filter((item) => item.itemType === "script")
      .map((script) => script.name)

    let scriptName = "New Script"
    let counter = 1
    while (scripts?.includes(scriptName)) {
      scriptName = `New Script (${counter})`
      counter++
    }

    createScriptMutation.mutate({
      title: scriptName,
      folderId,
    })
  }

  const handleCreateFolder = () => {
    const folders = folderContent?.items
      ?.filter((item) => item.itemType === "folder")
      .map((folder) => folder.name)

    let folderName = "New Folder"
    let counter = 1
    while (folders?.includes(folderName)) {
      folderName = `New Folder (${counter})`
      counter++
    }

    createFolderMutation.mutate({
      name: folderName,
    })
  }

  const filteredContent = folderContent?.items?.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-background">
      <Button onClick={() => cancelSubscription.mutate({})}>Cancelar</Button>

      <MetaTags />
      <Header />
      <main className="container mx-auto">
        <div className="mb-6 mt-4">
          <Breadcrumb className="mb-4 flex items-center gap-1">
            <BreadcrumbItem className="text-sm">
              <BreadcrumbLink
                asChild
                className={cn(
                  "cursor-pointer",
                  folderId === "home" ? "font-bold" : "text-muted-foreground",
                )}
              >
                <Link href="/scripts/folder/home">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {folderId !== "home" && (
              <BreadcrumbItem className="text-sm">
                <ChevronRight className="h-3 w-3 text-muted-foreground" />
                <BreadcrumbLink>
                  {folderContent?.currentFolder?.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
            )}
          </Breadcrumb>

          {/* Actions */}
          <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="max-w-auto w-full sm:max-w-xs">
              <Input
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs sm:text-sm"
              />
            </div>

            <div className="flex w-full max-w-[366px] items-center gap-3 sm:w-auto sm:max-w-[332px]">
              {folderId === "home" && (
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
              )}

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
          <ScriptsAndFoldersTable
            items={filteredContent}
            onRefresh={refetchFolderContent}
          />
        )}
      </main>
    </div>
  )
}
