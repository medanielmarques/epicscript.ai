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
import type { ResearchCardContent } from "@/types/research-card"
import { api } from "@/utils/api"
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
        <Popover
          open={isCollapsed ? false : isOpen && isHovering}
          onOpenChange={setIsOpen}
        >
          <PopoverTrigger asChild>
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
          </PopoverTrigger>
          <PopoverContent
            className="w-[200px] p-2"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="space-y-2">
              <p className="text-center text-sm text-muted-foreground">
                Wanna try something different?
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  variant="default"
                  size="sm"
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    regenerateCard({ id })
                  }}
                >
                  Regenerate
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete()
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <CollapsibleContent>
          <div className="space-y-4 p-4 pt-0">
            <Section title="Key Points">
              <List items={content.keyPoints} />
            </Section>

            {content.productionDetails?.relevant && (
              <Section title="Production Details">
                <div className="space-y-2">
                  {content.productionDetails.details.map((detail, i) => (
                    <div key={i} className="rounded-md bg-gray-50 p-2">
                      <p className="text-sm text-gray-700">{detail.fact}</p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <span>Source: {detail.source}</span>
                        <Badge variant="outline" className="text-xs">
                          {detail.confidence}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {content.technicalAnalysis?.relevant && (
              <Section title="Technical Analysis">
                {content.technicalAnalysis.details.map((detail, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-sm font-medium text-gray-700">
                      {detail.aspect}
                    </p>
                    <p className="text-sm text-gray-600">{detail.analysis}</p>
                    {detail.comparisons.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {detail.comparisons.map((comp, j) => (
                          <Badge key={j} variant="secondary">
                            {comp}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </Section>
            )}

            <Section title="Cultural Context">
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  {content.culturalContext.timeContext}
                </p>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Impact</p>
                  <List items={content.culturalContext.impact} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Reception</p>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      {content.culturalContext.reception.critical}
                    </p>
                    <p className="text-sm text-gray-600">
                      {content.culturalContext.reception.audience}
                    </p>
                    <List items={content.culturalContext.reception.metrics} />
                  </div>
                </div>
              </div>
            </Section>

            <Section title="Research Suggestions">
              {content.researchSuggestions.map((suggestion, i) => (
                <div key={i} className="space-y-1 rounded-md border p-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">
                      {suggestion.topic}
                    </p>
                    <Badge
                      variant={
                        suggestion.priority === "high"
                          ? "default"
                          : suggestion.priority === "medium"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {suggestion.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {suggestion.relevance}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {suggestion.keywords.map((keyword, j) => (
                      <Badge key={j} variant="outline">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </Section>

            <Section title="References">
              {content.references.map((ref, i) => (
                <div key={i} className="space-y-1 rounded-md border p-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{ref.type}</Badge>
                    <p className="text-sm font-medium text-gray-700">
                      {ref.title}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600">{ref.why}</p>
                  {ref.key_timestamp && (
                    <p className="text-xs text-gray-500">
                      Timestamp: {ref.key_timestamp}
                    </p>
                  )}
                  {ref.quote && (
                    <p className="text-sm italic text-gray-600">
                      "{ref.quote}"
                    </p>
                  )}
                </div>
              ))}
            </Section>

            <Section title="Content Enhancement">
              <div className="space-y-3">
                <div>
                  <p className="mb-1 text-xs text-gray-500">Information Gaps</p>
                  <List items={content.contentEnhancement.gaps} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Unique Angles</p>
                  <List items={content.contentEnhancement.angles} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Potential Hooks</p>
                  <List items={content.contentEnhancement.hooks} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Visual Ideas</p>
                  <List items={content.contentEnhancement.visualIdeas} />
                </div>
              </div>
            </Section>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
