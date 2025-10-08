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
} from "@/components/ui/sidebar"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { api } from "@/utils/api"
import { UserButton } from "@clerk/nextjs"
import { LayoutDashboard, MessageSquare, SquarePen } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import * as React from "react"

import { ScriptActionsMenu } from "./script-actions-menu"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    api.script.getAll.useInfiniteQuery(
      { limit: 40 },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        refetchOnWindowFocus: false,
      },
    )

  const scripts = React.useMemo(
    () => data?.pages.flatMap((page) => page.scripts) ?? [],
    [data],
  )

  // Auto-fetch if content doesn't fill the screen
  React.useEffect(() => {
    const scrollElement = scrollRef.current
    if (!scrollElement || isLoading || isFetchingNextPage) return

    // Use a small delay to ensure DOM is updated
    const timer = setTimeout(() => {
      const hasScroll = scrollElement.scrollHeight > scrollElement.clientHeight

      // If there's no scroll and there are more pages, fetch next page
      if (!hasScroll && hasNextPage) {
        void fetchNextPage()
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [scripts.length, hasNextPage, isFetchingNextPage, isLoading])

  // Infinite scroll handler
  React.useEffect(() => {
    const scrollElement = scrollRef.current
    if (!scrollElement) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollElement

      // Check if user scrolled near bottom (within 100px)
      if (
        scrollHeight - scrollTop - clientHeight < 100 &&
        hasNextPage &&
        !isFetchingNextPage
      ) {
        void fetchNextPage()
      }
    }

    scrollElement.addEventListener("scroll", handleScroll)
    return () => scrollElement.removeEventListener("scroll", handleScroll)
  }, [hasNextPage, isFetchingNextPage])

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

      <SidebarContent ref={scrollRef}>
        <NavMain
          scripts={scripts}
          isLoading={isLoading}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
        />
      </SidebarContent>

      <SidebarFooter className="flex flex-col gap-2 p-2">
        <div className="flex flex-col gap-1 group-data-[collapsible=icon]:items-center">
          <Link
            href="https://discord.gg/RhzZxWzg"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-[#5865f2] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
          >
            <Image
              src="/discord.svg"
              alt="Discord"
              width={16}
              height={16}
              className="flex-shrink-0"
            />
            <span className="text-xs group-data-[collapsible=icon]:hidden">
              Join our Discord Community
            </span>
          </Link>

          <Link
            href="https://epicscript.featurebase.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
          >
            <MessageSquare className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs group-data-[collapsible=icon]:hidden">
              Give us feedback
            </span>
          </Link>
        </div>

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

type NavMainProps = {
  scripts: Script[]
  isLoading: boolean
  hasNextPage?: boolean
  isFetchingNextPage: boolean
}

export function NavMain({
  scripts,
  isLoading,
  hasNextPage,
  isFetchingNextPage,
}: NavMainProps) {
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

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <span className="text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
              Loading...
            </span>
          </div>
        )}

        {scripts?.map((script) => (
          <SidebarMenuItem className="group/item" key={script.id}>
            <SidebarMenuButton className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
              <span>{formatScriptTitle(script.title)}</span>

              <ScriptActionsMenu
                scriptId={script.id}
                scriptTitle={script.title}
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}

        {isFetchingNextPage && (
          <div className="flex items-center justify-center py-2">
            <span className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
              Loading more...
            </span>
          </div>
        )}

        {!isLoading && scripts.length === 0 && (
          <div className="flex items-center justify-center py-4">
            <span className="text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
              No scripts yet
            </span>
          </div>
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}
