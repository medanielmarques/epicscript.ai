import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { api } from "@/utils/api"
import { PlusCircle } from "lucide-react"
import { useRouter } from "next/router"

export default function ScriptsPage() {
  const router = useRouter()
  const { data: scripts, isLoading } = api.script.getAll.useQuery()

  const handleScriptClick = (scriptId: string) => {
    router.push(`/editor/${scriptId}`)
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background">
        <div className="container mx-auto py-8">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Scripts</h1>
            <Button
              onClick={() => router.push("/scripts/new")}
              className="flex items-center gap-2"
            >
              <PlusCircle className="h-5 w-5" />
              New Script
            </Button>
          </div>
          <div className="py-12 text-center">
            <p className="text-muted-foreground">Loading scripts...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Scripts</h1>
          <Button
            onClick={() => router.push("/scripts/new")}
            className="flex items-center gap-2"
          >
            <PlusCircle className="h-5 w-5" />
            New Script
          </Button>
        </div>

        {!scripts?.length ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              No scripts yet. Create your first script!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {scripts.map((script) => (
              <Card
                key={script.id}
                className="cursor-pointer transition-colors hover:bg-accent/50"
                onClick={() => handleScriptClick(script.id)}
              >
                <CardHeader>
                  <CardTitle>{script.title}</CardTitle>
                  <CardDescription>
                    Last updated{" "}
                    {new Date(
                      script.updatedAt ?? new Date(),
                    ).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-2 text-muted-foreground">
                    {script.content
                      ? script.content.substring(0, 150)
                      : "No content yet"}
                  </p>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button variant="ghost" size="sm">
                    Open
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
