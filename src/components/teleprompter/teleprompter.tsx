import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { DotsHorizontalIcon } from "@radix-ui/react-icons"
import { GeistSans } from "geist/font/sans"
import {
  AlignCenter,
  AlignLeft,
  FlipHorizontal,
  FlipVertical,
  Pause,
  Play,
} from "lucide-react"
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react"

type TeleprompterProps = {
  content: string
  isPlaying: boolean
  setIsPlaying: Dispatch<SetStateAction<boolean>>
}

export function Teleprompter({
  content,
  isPlaying,
  setIsPlaying,
}: TeleprompterProps) {
  const [speed, setSpeed] = useState(2) // pixels per second
  const [fontSize, setFontSize] = useState(32)
  const [margin, setMargin] = useState(5)

  const [isMirrored, setIsMirrored] = useState(false)
  const [isVerticalMirrored, setIsVerticalMirrored] = useState(false)
  const [isTextCentered, setIsTextCentered] = useState(false)
  const [isAutoMode, setIsAutoMode] = useState(true)

  const containerRef = useRef<HTMLDivElement>(null)
  const animationFrameRef = useRef<number>()
  const lastTimeRef = useRef<number>()

  const scrollUp = () => {
    if (!containerRef.current) return
    containerRef.current.scrollTop -= speed
  }

  const scrollDown = () => {
    if (!containerRef.current) return
    containerRef.current.scrollTop += speed
  }

  const animate = (timestamp: number) => {
    if (!lastTimeRef.current) {
      lastTimeRef.current = timestamp
    }

    const deltaTime = timestamp - lastTimeRef.current
    if (deltaTime >= 1000 / 60) {
      // Cap at 60fps
      scrollDown()
      lastTimeRef.current = timestamp
    }

    if (isPlaying && isAutoMode) {
      animationFrameRef.current = requestAnimationFrame(animate)
    }
  }

  useEffect(() => {
    if (isPlaying && isAutoMode) {
      lastTimeRef.current = undefined
      animationFrameRef.current = requestAnimationFrame(animate)
      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }
      }
    }
  }, [isPlaying, isAutoMode])

  useEffect(() => {
    if (isAutoMode) return

    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.code) {
        case "Space":
          scrollDown()
          break
        case "ArrowUp":
          scrollUp()
          break
        case "ArrowDown":
          scrollDown()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [setIsPlaying, isAutoMode, scrollDown, scrollUp])

  const handleSpeedChange = (values: number[]) => {
    const newSpeed = values[0]
    if (typeof newSpeed === "number") {
      setSpeed(newSpeed)
    }
  }

  const handleFontSizeChange = (values: number[]) => {
    const newFontSize = values[0]
    if (typeof newFontSize === "number") {
      setFontSize(newFontSize)
    }
  }

  const handleMarginChange = (values: number[]) => {
    const newMargin = values[0]
    if (typeof newMargin === "number") {
      setMargin(newMargin)
    }
  }

  return (
    <div
      className="flex h-full w-full flex-col gap-4 px-8 sm:px-0"
      data-testid="teleprompter"
    >
      {/* Controls */}
      <div
        className={cn(
          "sticky top-0 flex flex-col items-center gap-4 bg-background p-2 sm:flex-row sm:p-4",
          isPlaying && "border-b opacity-20",
        )}
      >
        {/* Play/Pause / Auto Mode / Mirror / Text Centered */}
        <div className="flex items-center gap-4">
          <Button
            onClick={() => setIsPlaying(!isPlaying)}
            data-testid="teleprompter-play-button"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={() => setIsAutoMode((prev) => !prev)}
                  data-testid="teleprompter-auto-mode-button"
                  className="w-12"
                >
                  <span className="font-bold">{isAutoMode ? "M" : "A"}</span>
                </Button>
              </TooltipTrigger>

              <TooltipContent className="flex flex-col gap-2 p-6">
                <b>Auto/Manual Mode</b>
                <div className="border border-dashed border-gray-300"></div>
                <p>
                  <b>Auto:</b> Run the teleprompter automatically
                </p>
                <p>
                  <b>Manual:</b> Run the teleprompter manually by pressing the
                  spacebar
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={() => setIsMirrored(!isMirrored)}
                  data-testid="teleprompter-mirror-button"
                >
                  <FlipHorizontal className="h-4 w-4" />
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Mirror text horizontally</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={() => setIsVerticalMirrored(!isVerticalMirrored)}
                  data-testid="teleprompter-vertical-mirror-button"
                >
                  <FlipVertical className="h-4 w-4" />
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Mirror text vertically</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={() => setIsTextCentered(!isTextCentered)}
                  data-testid="teleprompter-text-centered-button"
                >
                  {isTextCentered ? (
                    <AlignLeft className="h-4 w-4" />
                  ) : (
                    <AlignCenter className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Align text {isTextCentered ? "left" : "center"}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="sm:hidden">
                <DotsHorizontalIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="flex flex-col gap-4">
              <div className="flex w-full max-w-72 items-center gap-2">
                <span className="text-sm">Speed</span>
                <Slider
                  value={[speed]}
                  onValueChange={handleSpeedChange}
                  min={0.5}
                  max={10}
                  step={0.5}
                  data-testid="teleprompter-speed-slider"
                  tabIndex={-1}
                />
              </div>

              <div className="flex w-full max-w-72 items-center gap-2">
                <span className="w-20 text-sm">Text Size</span>
                <Slider
                  value={[fontSize]}
                  onValueChange={handleFontSizeChange}
                  min={16}
                  max={72}
                  step={2}
                  data-testid="teleprompter-font-slider"
                  tabIndex={-1}
                />
              </div>

              <div className="flex w-full max-w-72 items-center gap-2">
                <span className="text-sm">Margin</span>
                <Slider
                  value={[margin]}
                  onValueChange={handleMarginChange}
                  min={1}
                  max={30}
                  step={1}
                  data-testid="teleprompter-margin-slider"
                  tabIndex={-1}
                />
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Sliders */}
        <div className="hidden w-full gap-6 sm:flex">
          <div className="flex w-full max-w-72 items-center gap-2">
            <span className="text-sm">Speed</span>
            <Slider
              value={[speed]}
              onValueChange={handleSpeedChange}
              min={0.5}
              max={10}
              step={0.5}
              data-testid="teleprompter-speed-slider"
              tabIndex={-1}
            />
          </div>

          <div className="flex w-full max-w-72 items-center gap-2">
            <span className="w-32 text-sm">Text Size</span>
            <Slider
              value={[fontSize]}
              onValueChange={handleFontSizeChange}
              min={16}
              max={72}
              step={2}
              data-testid="teleprompter-font-slider"
              tabIndex={-1}
            />
          </div>

          <div className="flex w-full max-w-72 items-center gap-2">
            <span className="text-sm">Margin</span>
            <Slider
              value={[margin]}
              onValueChange={handleMarginChange}
              min={1}
              max={30}
              step={1}
              data-testid="teleprompter-margin-slider"
              tabIndex={-1}
            />
          </div>
        </div>
      </div>

      {/* Text Display */}
      <div
        className="h-[calc(100vh-200px)] overflow-hidden bg-background"
        data-testid="teleprompter-container"
      >
        <div
          ref={containerRef}
          className={cn(
            GeistSans.className,
            "h-full overflow-y-auto p-2 leading-loose scrollbar-hide sm:p-8",
            isMirrored && "scale-x-[-1]",
            isVerticalMirrored && "scale-y-[-1]",
            isTextCentered && "text-center",
          )}
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: 1.5,
            marginLeft: `${margin}%`,
            marginRight: `${margin}%`,
          }}
          data-testid="teleprompter-content"
        >
          {content}
        </div>

        {/* Triangle indicator */}
        <div
          className={`pointer-events-none fixed left-0 top-[15%] ${
            isPlaying ? "block" : "hidden"
          }`}
        >
          <div className="h-0 w-0 border-b-[15px] border-l-[20px] border-t-[15px] border-b-transparent border-l-primary border-t-transparent" />
        </div>
      </div>
    </div>
  )
}
