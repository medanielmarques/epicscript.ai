import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

export function Demo() {
  return (
    <div className="container flex items-center justify-center">
      <Tabs
        defaultValue="generate-script"
        className="hidden w-full max-w-4xl sm:block"
      >
        <div className="flex justify-center">
          <TabsList className="mb-3">
            <TabsTrigger
              className="px-4 md:px-6 md:text-base"
              value="generate-script"
            >
              1. Generate Script
            </TabsTrigger>

            <TabsTrigger className="px-4 md:px-6 md:text-base" value="research">
              2. Research
            </TabsTrigger>

            <TabsTrigger className="px-4 md:px-6 md:text-base" value="write">
              3. Write/Adjust
            </TabsTrigger>

            <TabsTrigger className="px-4 md:px-6 md:text-base" value="record">
              4. Record
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="generate-script">
          <DemoVideo videoUrl="/demo/generate-script.webm" />
        </TabsContent>

        <TabsContent value="research">
          <DemoVideo videoUrl="/demo/research.webm" />
        </TabsContent>

        <TabsContent value="write">
          <DemoVideo videoUrl="/demo/write.webm" />
        </TabsContent>

        <TabsContent value="record">
          <div className="flex flex-col gap-8">
            <DemoVideo videoUrl="/demo/record.webm" />

            <div className="flex justify-center">
              <Link
                href="https://epicscri.pt/editor/pffwbrfaheyx"
                target="_blank"
              >
                <Button className="px-8 py-6 text-lg font-semibold md:px-16">
                  See it for yourself!
                </Button>
              </Link>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <DemoMobile />
    </div>
  )
}

export function DemoMobile() {
  return (
    <Tabs defaultValue="generate-script" className="w-full max-w-4xl sm:hidden">
      <div className="flex flex-col">
        <div className="mb-1 flex w-full gap-1">
          <TabsList className="w-1/2">
            <TabsTrigger className="w-full text-xs" value="generate-script">
              1. Generate Script
            </TabsTrigger>
          </TabsList>

          <TabsList className="w-1/2">
            <TabsTrigger className="w-full text-xs" value="research">
              2. Research
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex w-full gap-1">
          <TabsList className="w-1/2">
            <TabsTrigger className="w-full text-xs" value="write">
              3. Write/Adjust
            </TabsTrigger>
          </TabsList>

          <TabsList className="w-1/2">
            <TabsTrigger className="w-full text-xs" value="record">
              4. Record
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      <TabsContent value="generate-script">
        <DemoVideo videoUrl="/demo/generate-script.webm" />
      </TabsContent>

      <TabsContent value="research">
        <DemoVideo videoUrl="/demo/research.webm" />
      </TabsContent>

      <TabsContent value="write">
        <DemoVideo videoUrl="/demo/write.webm" />
      </TabsContent>

      <TabsContent value="record">
        <div className="flex flex-col gap-8">
          <DemoVideo videoUrl="/demo/record.webm" />

          <div className="flex justify-center">
            <Link
              href="https://epicscri.pt/editor/pffwbrfaheyx"
              target="_blank"
            >
              <Button className="py-6 text-lg font-semibold md:px-16">
                See it for yourself!
              </Button>
            </Link>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  )
}

function DemoVideo({
  videoUrl,
  autoplay = true,
}: {
  videoUrl: string
  autoplay?: boolean
}) {
  return (
    <div className="rounded-2xl bg-primary/20">
      <video
        className="rounded-2xl bg-cover object-cover p-px"
        controls={false}
        autoPlay={autoplay}
        loop
        muted
      >
        <source src={videoUrl} type="video/webm" />
      </video>
    </div>
  )
}
