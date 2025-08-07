import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"
import Link from "next/link"

export default function CheckoutSuccess() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-8">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
            <h1 className="mb-4 text-4xl font-bold text-foreground">
              Payment Successful!
            </h1>
            <p className="text-lg text-muted-foreground">
              Thank you for subscribing to Epic Script. Your account has been
              upgraded and you can now start creating amazing scripts.
            </p>
          </div>

          <div className="space-y-4">
            <Button size="lg" asChild>
              <Link href="/scripts/folder/home">Go to Scripts</Link>
            </Button>

            <div>
              <Button variant="outline" asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </div>

          <div className="mt-12 rounded-lg bg-muted p-6">
            <h3 className="mb-2 text-lg font-semibold">What&apos;s Next?</h3>
            <ul className="text-left text-sm text-muted-foreground">
              <li className="mb-1">• Start creating your first script</li>
              <li className="mb-1">• Use the AI research assistant</li>
              <li className="mb-1">
                • Export your scripts in multiple formats
              </li>
              <li>• Collaborate with your team</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
