"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Clock, Coins, FileText } from "lucide-react"

interface DurationOption {
  duration: number
  words: number
  credits: number
  label: string
}

const WORDS_PER_MINUTE = 160
const TOTAL_CREDITS = (duration: number) => (duration <= 30 ? 1 : 2)
const DURATIONS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60]

const DURATION_OPTIONS: DurationOption[] = DURATIONS.map((duration) => ({
  duration,
  words: duration * WORDS_PER_MINUTE,
  credits: TOTAL_CREDITS(duration),
  label: `${duration} minutes`,
}))

interface DurationGridProps {
  selected: number
  onSelect: (duration: number, words: number, credits: number) => void
}

export function DurationGrid({ selected, onSelect }: DurationGridProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-primary/10 p-2">
        <div className="flex items-center gap-2 text-xs text-primary">
          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="font-medium">Based on ~160 words per minute</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {DURATION_OPTIONS.map((option) => (
          <Card
            key={option.duration}
            className={`cursor-pointer py-4 transition-all hover:shadow-md ${
              selected === option.duration
                ? "bg-primary/10 ring-2 ring-primary"
                : "hover:bg-muted/50"
            }`}
            onClick={() =>
              onSelect(option.duration, option.words, option.credits)
            }
          >
            <CardContent className="p-2 text-center">
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Clock className="mr-1 h-3 w-3 text-primary" />
                  <span className="text-sm font-semibold">{option.label}</span>
                </div>
                <div className="space-y-0.5 text-xs text-muted-foreground">
                  <div className="flex items-center justify-center">
                    <FileText className="mr-1 h-2.5 w-2.5" />
                    <span>{option.words} words</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <Coins className="mr-1 h-2.5 w-2.5" />
                    <span>
                      {option.credits}{" "}
                      {option.credits > 1 ? "credits" : "credit"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
