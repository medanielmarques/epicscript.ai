import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

export function Demo() {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <div className="relative mx-auto max-w-5xl rounded-2xl">
      {!isPlaying ? (
        <>
          <Image
            src="/demo/demo.gif"
            alt="Epic Script Demo"
            width={1000}
            height={1000}
            className="rounded-2xl opacity-60"
          />

          <Button
            onClick={() => setIsPlaying(true)}
            className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 transform rounded-3xl bg-primary/90 p-6 text-primary-foreground transition-transform hover:scale-110"
            aria-label="Play video"
          >
            <Play className="size-8" />
          </Button>
        </>
      ) : (
        <video className="rounded-2xl" autoPlay muted controls>
          <source src="/demo/demo.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  )
}
