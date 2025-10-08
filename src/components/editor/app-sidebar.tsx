import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { api } from "@/utils/api"
import { UserButton } from "@clerk/nextjs"
import {
  LayoutDashboard,
  MoreHorizontal,
  Pencil,
  SquarePen,
  Trash,
} from "lucide-react"
import Link from "next/link"
import * as React from "react"

import { Dialog } from "../ui/dialog"
import { DeleteScriptDialog } from "./delete-script-dialog"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: scripts } = api.script.getAll.useQuery(undefined, {
    refetchOnWindowFocus: false,
  })

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="flex flex-row items-center justify-between group-data-[collapsible=icon]:justify-center">
        <Link
          href="/"
          className="ml-2 text-xl font-bold group-data-[collapsible=icon]:hidden"
        >
          epicscript
        </Link>

        <div className="flex items-center gap-1">
          <ToggleTheme className="group-data-[collapsible=icon]:hidden" />
          <SidebarTrigger className="h-10 w-10 group-data-[collapsible=icon]:mx-auto" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain scripts={scripts} />
      </SidebarContent>

      <SidebarFooter className="p-2">
        <div className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-accent/50 group-data-[collapsible=icon]:justify-center">
          <UserButton />
          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium text-foreground">
              Daniel Marques
            </span>
            <span className="text-xs text-muted-foreground">Creator</span>
          </div>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

type Script = {
  title: string | null
  id: string
  updatedAt: Date | null
}

export function NavMain({ scripts }: { scripts: Script[] | undefined }) {
  const { isMobile } = useSidebar()

  const utils = api.useUtils()
  const { mutate: deleteScriptMutation } = api.script.delete.useMutation({
    onSuccess: () => {
      void utils.script.getAll.invalidate()
    },
  })

  function formatScriptTitle(title: string | null) {
    if (!title) return ""

    const MAX_TITLE_LENGTH = 20
    const IS_TRUNCATED = title.length > MAX_TITLE_LENGTH

    const truncatedTitle = `${title.slice(0, MAX_TITLE_LENGTH)}...`

    return IS_TRUNCATED ? truncatedTitle : title
  }

  return (
    <SidebarGroup className="gap-4">
      <div className="flex flex-col gap-1">
        <SidebarMenuButton className="justify-start px-4" tooltip="New Script">
          <SquarePen className="h-4 w-4" />
          <span className="group-data-[collapsible=icon]:hidden">
            New Script
          </span>
        </SidebarMenuButton>

        <SidebarMenuButton className="justify-start px-4" tooltip="Dashboard">
          <LayoutDashboard className="h-4 w-4" />
          <Link href="/dashboard">
            <span className="group-data-[collapsible=icon]:hidden">
              Dashboard
            </span>
          </Link>
        </SidebarMenuButton>
      </div>

      <SidebarMenu>
        <SidebarGroupLabel>Scripts</SidebarGroupLabel>
        {scripts?.map((script) => (
          <SidebarMenuItem className="group/item" key={script.id}>
            <SidebarMenuButton className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
              <span>{formatScriptTitle(script.title)}</span>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <MoreHorizontal className="ml-auto opacity-0 transition-opacity group-hover/item:opacity-100" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side={isMobile ? "bottom" : "right"}
                  align={isMobile ? "end" : "start"}
                  className="rounded-lg"
                >
                  <DropdownMenuItem>
                    <Pencil className="h-4 w-4" />
                    Rename
                  </DropdownMenuItem>

                  <DeleteScriptDialog scriptId={script.id} />
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
