import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { WritingStyle } from "@/types/script"

const WRITING_STYLES: { value: WritingStyle; label: string }[] = [
  { value: "Casual", label: "Casual" },
  { value: "Professional", label: "Professional" },
  { value: "Engaging", label: "Engaging" },
  { value: "Humorous", label: "Humorous" },
  { value: "Authoritative", label: "Authoritative" },
  { value: "Empathetic", label: "Empathetic" },
]

type WritingStyleSelectProps = {
  value?: WritingStyle
  onValueChange: (value: WritingStyle) => void
  className?: string
}

export function WritingStyleSelect({
  value,
  onValueChange,
  className,
}: WritingStyleSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className} data-testid="writing-style-select">
        <SelectValue placeholder={`✍️ Writing Style: ${value ?? "Default"}`} />
      </SelectTrigger>
      <SelectContent>
        {WRITING_STYLES.map((style) => (
          <SelectItem
            key={style.value}
            value={style.value}
            data-testid={`writing-style-option-${style.value.toLowerCase()}`}
          >
            {style.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
