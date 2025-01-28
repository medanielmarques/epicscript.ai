import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useResearchCards } from "@/contexts/research-cards-context"
import type { ResearchCardContent } from "@/types/research-card"
import { api } from "@/utils/api"
import {
  Bookmark,
  ChevronDown,
  Lightbulb,
  Loader2,
  Pin,
  PinOff,
  RotateCw,
  Search,
  Trash2,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"

type ResearchCardProps = {
  id: string
  content: ResearchCardContent
  isCollapsed: boolean
  isPinned?: boolean
}

function highlightText(text: string, searchTerm: string) {
  if (!searchTerm || !text) return text

  const terms = searchTerm.toLowerCase().split(" ")
  let highlightedText = text

  terms.forEach((term) => {
    const regex = new RegExp(`(${term})`, "gi")
    highlightedText = highlightedText.replace(
      regex,
      '<span class="bg-yellow-200 dark:bg-yellow-900">$1</span>',
    )
  })

  return highlightedText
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
      <h4 className="text-sm font-medium text-foreground">{title}</h4>
      {children}
    </div>
  )
}

function List({
  items,
  isHtml = false,
}: {
  items: string[]
  isHtml?: boolean
}) {
  if (!items.length) return null
  return (
    <ul className="space-y-1">
      {items.map((item, i) => (
        <li
          key={i}
          className="text-sm text-foreground before:mr-2 before:text-muted-foreground before:content-['•']"
          {...(isHtml
            ? { dangerouslySetInnerHTML: { __html: item } }
            : { children: item })}
        />
      ))}
    </ul>
  )
}

export function ResearchCard({
  id,
  content,
  isCollapsed: initialCollapsed,
  isPinned: initialPinned = false,
}: ResearchCardProps) {
  const [isPinned, setIsPinned] = useState(initialPinned)
  const { expandedCardId, setExpandedCardId } = useResearchCards()
  const searchParams = useSearchParams()
  const searchTerm = searchParams.get("search") || ""

  const utils = api.useUtils()

  const { mutate: updateCard } = api.cards.update.useMutation({
    onSuccess: () => utils.cards.get.invalidate(),
  })

  const { mutate: deleteCard, isPending: isPendingDeleteCard } =
    api.cards.delete.useMutation({
      onSuccess: () => utils.cards.get.invalidate(),
    })

  const { mutate: regenerateCard, isPending: isPendingRegenerateCard } =
    api.cards.regenerate.useMutation({
      onSuccess: () => utils.cards.get.invalidate(),
    })

  const handleCollapseChange = (collapsed: boolean) => {
    setExpandedCardId(collapsed ? null : id)
    updateCard({ id, isCollapsed: collapsed })
  }

  const isExpanded = expandedCardId === id

  const handlePinChange = () => {
    setIsPinned(!isPinned)
    updateCard({ id, isPinned: !isPinned })
  }

  return (
    <Card className="relative transition-shadow hover:shadow-md">
      {(isPendingRegenerateCard || isPendingDeleteCard) && (
        <div className="absolute inset-0 z-50 flex items-center justify-center rounded-lg bg-background/80 backdrop-blur-sm">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <Collapsible
        open={isExpanded}
        onOpenChange={(open) => handleCollapseChange(!open)}
      >
        <div className="border-b border-border">
          <div className="relative">
            <CollapsibleTrigger data-testid="research-card-trigger" asChild>
              <div className="flex cursor-pointer flex-col gap-3 px-4 py-3 transition-colors">
                <div className="flex w-full items-center gap-4">
                  <div className="flex w-full items-center justify-between">
                    <div className="flex min-w-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0 text-muted-foreground hover:bg-transparent"
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePinChange()
                        }}
                      >
                        {isPinned ? (
                          <PinOff className="h-[14px] w-[14px]" />
                        ) : (
                          <Pin className="h-[14px] w-[14px]" />
                        )}
                      </Button>

                      <h3
                        className="truncate text-sm font-medium text-foreground"
                        dangerouslySetInnerHTML={{
                          __html: highlightText(
                            content.context.topic,
                            searchTerm,
                          ),
                        }}
                      />
                    </div>

                    <div>
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="ml-1 flex items-center gap-4">
                    <div
                      className="flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                      onClick={() => regenerateCard({ id })}
                    >
                      <RotateCw className="h-3 w-3" />
                      <span className="text-xs">Regenerate</span>
                    </div>

                    <div
                      className="flex items-center gap-1 text-gray-600 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-500"
                      onClick={() => deleteCard({ id })}
                    >
                      <Trash2 className="h-3 w-3" />
                      <span className="text-xs">Delete</span>
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent className="animate-accordion-down">
          <div className="border-t">
            <Tabs defaultValue="essentials">
              <TabsList className="w-full">
                <TabsTrigger
                  data-testid="research-card-tabs-trigger-essentials"
                  value="essentials"
                  className="flex-1 [&[data-state=active]>svg]:fill-foreground [&[data-state=active]>svg]:text-foreground"
                >
                  <Bookmark className="mr-2 h-4 w-4" />
                  Essentials
                </TabsTrigger>
                <TabsTrigger
                  data-testid="research-card-tabs-trigger-research"
                  value="research"
                  className="flex-1 [&[data-state=active]>svg]:fill-foreground [&[data-state=active]>svg]:text-foreground"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Research
                </TabsTrigger>
                <TabsTrigger
                  data-testid="research-card-tabs-trigger-insights"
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
                      <List
                        items={content.essentials.keyPoints.map((point) =>
                          highlightText(point, searchTerm),
                        )}
                        isHtml
                      />
                    </Section>
                    <Section title="Quick Facts">
                      {content.essentials.quickFacts.map((fact, i) => (
                        <div key={i} className="rounded-md bg-muted p-2">
                          <p
                            className="text-sm text-foreground"
                            dangerouslySetInnerHTML={{
                              __html: highlightText(fact.fact, searchTerm),
                            }}
                          />
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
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
                            <p
                              className="font-medium text-foreground"
                              dangerouslySetInnerHTML={{
                                __html: highlightText(
                                  suggestion.topic,
                                  searchTerm,
                                ),
                              }}
                            />
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {suggestion.keywords.map((keyword, j) => (
                              <Badge
                                key={j}
                                variant="secondary"
                                dangerouslySetInnerHTML={{
                                  __html: highlightText(keyword, searchTerm),
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </Section>

                    <Section title="Sources">
                      {content.research.sources.map((source, i) => (
                        <div key={i} className="rounded-md bg-muted p-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{source.type}</Badge>
                            <p
                              className="text-sm font-medium text-foreground"
                              dangerouslySetInnerHTML={{
                                __html: highlightText(source.title, searchTerm),
                              }}
                            />
                          </div>
                          <p
                            className="mt-1 text-sm text-muted-foreground"
                            dangerouslySetInnerHTML={{
                              __html: highlightText(
                                source.relevance,
                                searchTerm,
                              ),
                            }}
                          />
                        </div>
                      ))}
                    </Section>
                  </div>
                </TabsContent>

                <TabsContent value="insights">
                  <div className="space-y-4">
                    <Section title="Angles">
                      <List
                        items={content.insights.angles.map((angle) =>
                          highlightText(angle, searchTerm),
                        )}
                        isHtml
                      />
                    </Section>
                    <Section title="Visual Ideas">
                      <List
                        items={content.insights.visualIdeas.map((idea) =>
                          highlightText(idea, searchTerm),
                        )}
                        isHtml
                      />
                    </Section>
                    <Section title="Context">
                      {content.insights.context.historical && (
                        <div className="rounded-md bg-muted p-2">
                          <p className="text-xs text-muted-foreground">
                            Historical Context
                          </p>
                          <p
                            className="text-sm text-foreground"
                            dangerouslySetInnerHTML={{
                              __html: highlightText(
                                content.insights.context.historical,
                                searchTerm,
                              ),
                            }}
                          />
                        </div>
                      )}
                      {content.insights.context.cultural && (
                        <div className="mt-2 rounded-md bg-muted p-2">
                          <p className="text-xs text-muted-foreground">
                            Cultural Context
                          </p>
                          <p
                            className="text-sm text-foreground"
                            dangerouslySetInnerHTML={{
                              __html: highlightText(
                                content.insights.context.cultural,
                                searchTerm,
                              ),
                            }}
                          />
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
