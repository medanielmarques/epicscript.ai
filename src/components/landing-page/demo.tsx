import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function Demo() {
  return (
    <div className="container flex items-center justify-center">
      <Tabs defaultValue="research">
        <TabsList className="">
          <TabsTrigger className="px-6" value="research">
            (1) Research
          </TabsTrigger>

          <TabsTrigger className="px-6" value="generate-script">
            (2) Generate Script
          </TabsTrigger>

          <TabsTrigger className="px-6" value="write">
            (3) Write/Adjust
          </TabsTrigger>

          <TabsTrigger className="px-6" value="record">
            (4) Record
          </TabsTrigger>
        </TabsList>

        <TabsContent value="research"></TabsContent>
        <TabsContent value="generate-script"></TabsContent>
        <TabsContent value="write"></TabsContent>
        <TabsContent value="record"></TabsContent>
      </Tabs>
    </div>
  )
}
