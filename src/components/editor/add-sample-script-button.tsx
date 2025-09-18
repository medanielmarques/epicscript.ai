import { Button } from "@/components/ui/button"
import { useScriptEditorContext } from "@/providers/script-editor-provider"
import { ReceiptTextIcon } from "lucide-react"

// This is dev only
export function SampleScriptButton() {
  const { editor } = useScriptEditorContext()

  const sampleScript = `
<p>When you hear the name One Piece, you might imagine a classic pirate adventure filled with treasure hunts and high-seas escapades. But this isn’t just any swashbuckling saga—it's an epic that outsmarts every expectation with layers of ingenious storytelling and artistry. The series turns every preconceived notion on its head, and today, I'll show you exactly how it goes far beyond what you might think.</p>
<p>First off, let’s talk about the world itself—the crazy geography that makes every new island feel like an unpredictable adventure. From islands where the laws of gravity seem optional to seas where the impossible becomes routine, One Piece's world design is as quirky as it is brilliant. This outlandish terrain isn’t just for show; it fuels creative battles, unexpected alliances, and even surprising emotional twists. Imagine navigating a funhouse where every turn sets the stage for bigger, bizarre surprises—it's a wild ride that keeps you guessing.</p>
<p>And then there are those moments that catch you off guard, merging humor with a punch of emotion. One Piece masterfully blends laugh-out-loud antics with heart-tugging scenes that leave a lasting impact. In one minute you might be clapping along to a raucous celebration, and the next you’re drawn into a tender exchange that proves even the boldest adventurers have hearts. These bittersweet fluctuations not only keep the narrative fresh but remind us that even in a world of fantastical exploits, genuine emotion always finds a way to shine.</p>
<p>But if there's one element that truly steals the show, it's the unforgettable character development. Every crewmember, from the ever-determined captain to the delightfully eccentric sidekicks, evolves in ways that are as unpredictable as a storm at sea. Their growth unfolds with the kind of authenticity that sets One Piece apart from any other tale, transforming each episode into a journey of discovery that strikes you right in the feels. This deep-dive into human nature is what elevates the series from a great adventure to a masterpiece of character exploration.</p>
<p>In the end, One Piece is a symphony of clever storytelling, wild innovation, soul-stirring emotions, and character arcs that keep evolving long after the credits roll. By balancing outrageous world-building with moments of genuine relatability, it doesn’t just meet the lofty promises of its title—it exceeds them in every conceivable way. So whether you're a die-hard fan or a curious newcomer, get ready to set sail on a journey that redefines what it means to be truly epic.</p>
  `

  const handleAddSampleScript = () => {
    editor?.chain().insertContent(sampleScript).run()
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleAddSampleScript}>
      <ReceiptTextIcon className="h-4 w-4" />
    </Button>
  )
}
