import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import Link from "next/link"

export function Demo() {
  return (
    <div className="container flex items-center justify-center">
      <Tabs
        defaultValue="generate-script"
        className="hidden w-full max-w-4xl sm:block"
      >
        <div className="flex justify-center">
          <TabsList className="mb-1">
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
          <DemoVideo
            videoUrl="https://www.loom.com/embed/be268ae3373e4ed1960bfb4d33c39e73?sid=0d7064ec-0964-424e-aaff-c7f664144543"
            className="pb-[71.2%]"
            autoplay={false}
          />
        </TabsContent>

        <TabsContent value="research">
          <DemoVideo
            videoUrl="https://www.loom.com/embed/be4b919a8f474d69ad4e277360c00be0?sid=5f84efeb-4bea-4ebc-803e-e7512555829f"
            className="pb-[71.24%]"
          />
        </TabsContent>

        <TabsContent value="write">
          <DemoVideo
            videoUrl="https://www.loom.com/embed/4de845cb786b4f09be6102cb204bde58?sid=343c77b5-9e43-4d30-89fb-7564f6c5923b"
            className="pb-[72.09%]"
          />
        </TabsContent>

        <TabsContent value="record">
          <div className="flex flex-col gap-8">
            <DemoVideo
              videoUrl="https://www.loom.com/embed/56f78506adcc450eb151382337243e15?sid=4ec89f71-159f-4e47-9a83-9d637c88ef19"
              className="pb-[73.36%]"
            />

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
        <DemoVideo
          videoUrl="https://www.loom.com/embed/be268ae3373e4ed1960bfb4d33c39e73?sid=0d7064ec-0964-424e-aaff-c7f664144543"
          className="pb-[71.2%]"
          autoplay={false}
        />
      </TabsContent>

      <TabsContent value="research">
        <DemoVideo
          videoUrl="https://www.loom.com/embed/be4b919a8f474d69ad4e277360c00be0?sid=5f84efeb-4bea-4ebc-803e-e7512555829f"
          className="pb-[71.24%]"
        />
      </TabsContent>

      <TabsContent value="write">
        <DemoVideo
          videoUrl="https://www.loom.com/embed/4de845cb786b4f09be6102cb204bde58?sid=343c77b5-9e43-4d30-89fb-7564f6c5923b"
          className="pb-[72.09%]"
        />
      </TabsContent>

      <TabsContent value="record">
        <div className="flex flex-col gap-8">
          <DemoVideo
            videoUrl="https://www.loom.com/embed/56f78506adcc450eb151382337243e15?sid=4ec89f71-159f-4e47-9a83-9d637c88ef19"
            className="pb-[73.36%]"
          />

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
  className,
  autoplay = true,
}: {
  videoUrl: string
  className: string
  autoplay?: boolean
}) {
  return (
    <div className={cn("relative h-0", className)}>
      <iframe
        src={`${videoUrl}&autoplay=${autoplay}&hide_share=true&hide_title=true&hide_owner=true&hideEmbedTopBar=true`}
        allowFullScreen
        className="absolute left-0 top-0 h-full w-full"
      />
    </div>
  )
}

{
  /* <div className={cn("relative h-0", className)}>
      <iframe
        src={`${videoUrl}&autoplay=${autoplay}&hide_share=true&hide_title=true&hide_owner=true&hideEmbedTopBar=true`}
        allowFullScreen
        className="absolute left-0 top-0 h-full w-full"
      />
    </div> */
}

{
  /* <div className={className}>
      <iframe
        src={`${videoUrl}&autoplay=${autoplay}&hide_share=true&hide_title=true&hide_owner=true&hideEmbedTopBar=true`}
        allowFullScreen
        className="h-screen max-h-[637px] w-full max-w-[896px]"
      />
    </div> */
}
