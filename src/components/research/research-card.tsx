import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ResearchCardContent } from "@/types/research-card"
import { api } from "@/utils/api"
import { Bookmark, Lightbulb, Search } from "lucide-react"
import { useRef, useState } from "react"

type NewResearchCardProps = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  onDelete: () => void
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-gray-900">{title}</h4>
      {children}
    </div>
  )
}

function List({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <ul className="space-y-1">
      {items.map((item, i) => (
        <li
          key={i}
          className="text-sm text-gray-600 before:mr-2 before:text-gray-400 before:content-['•']"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export function NewResearchCard({
  id,
  content,
  isCollapsed: initialCollapsed,
  onDelete,
}: NewResearchCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed)
  const [isOpen, setIsOpen] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()

  const utils = api.useUtils()
  const { mutate: updateCard } = api.cards.update.useMutation()
  const { mutate: regenerateCard } = api.cards.regenerate.useMutation({
    onSuccess: () => {
      void utils.cards.get.invalidate()
    },
  })

  const handleCollapseChange = (collapsed: boolean) => {
    setIsCollapsed(collapsed)
    updateCard({ id, isCollapsed: collapsed })
  }

  const handleMouseEnter = () => {
    if (isCollapsed) return
    setIsHovering(true)
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true)
    }, 500)
  }

  const handleMouseLeave = () => {
    if (isCollapsed) return
    setIsHovering(false)
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false)
    }, 100)
  }

  return (
    <Card className="relative">
      <Collapsible
        open={!isCollapsed}
        onOpenChange={(open) => handleCollapseChange(!open)}
      >
        <div className="flex items-center justify-between p-4">
          <div
            className="flex-1 cursor-pointer"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <h3 className="font-medium">{content.context.topic}</h3>
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">
                {content.context.type}
              </p>
              <Badge
                variant={
                  content.context.confidence === "high"
                    ? "default"
                    : content.context.confidence === "medium"
                      ? "secondary"
                      : "outline"
                }
              >
                {content.context.confidence}
              </Badge>
            </div>
          </div>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm">
              {isCollapsed ? "Show" : "Hide"}
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent>
          <div className="border-t">
            <Tabs defaultValue="essentials">
              <TabsList className="w-full">
                <TabsTrigger
                  value="essentials"
                  className="flex-1 [&[data-state=active]>svg]:fill-foreground [&[data-state=active]>svg]:text-foreground"
                >
                  <Bookmark className="mr-2 h-4 w-4" />
                  Essentials
                </TabsTrigger>
                <TabsTrigger
                  value="research"
                  className="flex-1 [&[data-state=active]>svg]:fill-foreground [&[data-state=active]>svg]:text-foreground"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Research
                </TabsTrigger>
                <TabsTrigger
                  value="insights"
                  className="flex-1 [&[data-state=active]>svg]:fill-foreground [&[data-state=active]>svg]:text-foreground"
                >
                  <Lightbulb className="mr-2 h-4 w-4" />
                  Insights
                </TabsTrigger>
              </TabsList>

              <div className="p-4">
                <TabsContent value="essentials">
                  <div className="space-y-3">
                    <Section title="Key Points">
                      <List items={content.essentials.keyPoints} />
                    </Section>
                    <Section title="Quick Facts">
                      {content.essentials.quickFacts.map((fact, i) => (
                        <div key={i} className="rounded-md bg-gray-50 p-2">
                          <p className="text-sm">{fact.fact}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                              Source: {fact.source}
                            </span>
                            <Badge variant="outline">{fact.confidence}</Badge>
                          </div>
                        </div>
                      ))}
                    </Section>
                  </div>
                </TabsContent>

                <TabsContent value="research">
                  <div className="space-y-4">
                    <Section title="Research Suggestions">
                      {content.research.suggestions.map((suggestion, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                suggestion.priority === "high"
                                  ? "default"
                                  : "outline"
                              }
                            >
                              {suggestion.priority}
                            </Badge>
                            <p className="font-medium">{suggestion.topic}</p>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {suggestion.keywords.map((keyword, j) => (
                              <Badge key={j} variant="secondary">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </Section>

                    <Section title="Sources">
                      {content.research.sources.map((source, i) => (
                        <div key={i} className="rounded-md border p-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{source.type}</Badge>
                            <p className="text-sm font-medium">
                              {source.title}
                            </p>
                          </div>
                          <p className="mt-1 text-sm text-gray-600">
                            {source.relevance}
                          </p>
                        </div>
                      ))}
                    </Section>
                  </div>
                </TabsContent>

                <TabsContent value="insights">
                  <div className="space-y-4">
                    <Section title="Angles">
                      <List items={content.insights.angles} />
                    </Section>
                    <Section title="Visual Ideas">
                      <List items={content.insights.visualIdeas} />
                    </Section>
                    <Section title="Context">
                      {content.insights.context.historical && (
                        <div className="rounded-md bg-gray-50 p-2">
                          <p className="text-xs text-gray-500">
                            Historical Context
                          </p>
                          <p className="text-sm">
                            {content.insights.context.historical}
                          </p>
                        </div>
                      )}
                      {content.insights.context.cultural && (
                        <div className="mt-2 rounded-md bg-gray-50 p-2">
                          <p className="text-xs text-gray-500">
                            Cultural Context
                          </p>
                          <p className="text-sm">
                            {content.insights.context.cultural}
                          </p>
                        </div>
                      )}
                    </Section>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
