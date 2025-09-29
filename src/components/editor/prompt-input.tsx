import { Input } from "@/components/ui/input"

export function PromptInput({
  placeholder,
  chatInput,
  setChatInput,
  handleChatSubmit,
}: {
  placeholder: string
  chatInput: string
  setChatInput: (value: string) => void
  handleChatSubmit: () => void
}) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && chatInput.trim()) {
      e.preventDefault()
      handleChatSubmit()
    }
  }

  return (
    <Input
      placeholder={placeholder}
      value={chatInput}
      onChange={(e) => setChatInput(e.target.value)}
      className="h-14 rounded-full border-input px-6 pr-20 shadow-md"
      onKeyDown={handleKeyDown}
    />
  )
}
