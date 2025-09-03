import { Button } from "@/components/ui/button"
import { CheckIcon } from "lucide-react"
import Link from "next/link"

export type PricingPlanCardProps = {
  // Header section
  heading: string
  subHeading: string

  // Price section
  monthlyPrice: number
  annualPrice: number
  isAnnual: boolean

  // Badge and styling
  isPopular?: boolean
  popularBadgeText?: string

  // Features list
  features: string[]

  // Action button
  buttonText: string
  buttonHref?: string
  onButtonClick?: () => void

  // Additional info
  cancelText?: string
  annualSavingsText?: string
}

export function PricingPlanCard({
  heading,
  subHeading,
  monthlyPrice,
  annualPrice,
  isAnnual,
  isPopular = false,
  popularBadgeText = "Most Popular",
  features,
  buttonText,
  buttonHref,
  onButtonClick,
  cancelText = "Cancel anytime",
  annualSavingsText,
}: PricingPlanCardProps) {
  const currentPrice = isAnnual ? annualPrice : monthlyPrice
  const annualTotal = annualPrice * 12
  const monthlySavings = monthlyPrice - annualPrice
  const annualSavingsPercentage = Math.round(
    ((monthlySavings * 12) / (monthlyPrice * 12)) * 100,
  )

  const cardClasses = isPopular
    ? "relative mx-auto flex w-96 max-w-lg flex-col rounded-lg border-2 border-primary bg-card p-6 text-center text-card-foreground shadow-lg xl:p-8"
    : "mx-auto flex w-96 max-w-lg flex-col rounded-lg border bg-card p-6 text-center text-card-foreground shadow xl:p-8"

  return (
    <div className={cardClasses}>
      {/* Popular badge */}
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 transform">
          <span className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
            {popularBadgeText}
          </span>
        </div>
      )}

      {/* Header */}
      <h3 className="mb-4 text-2xl font-semibold">{heading}</h3>
      <p className="font-light text-muted-foreground sm:text-lg">
        {subHeading}
      </p>

      {/* Price */}
      <div className="my-8 flex items-baseline justify-center">
        <span className="mr-2 text-5xl font-extrabold">${currentPrice}</span>
        <span className="text-muted-foreground">/month</span>
      </div>

      {/* Annual pricing info */}
      {isAnnual && (
        <div className="mb-4 text-sm text-primary">
          ${annualTotal} billed annually{" "}
          <span className="rounded-full bg-primary/10 px-2 py-1 text-sm font-bold text-primary">
            {annualSavingsText || `Save ${annualSavingsPercentage}%`}
          </span>
        </div>
      )}

      {/* Cancel text */}
      <span className="mb-4 text-sm text-muted-foreground">{cancelText}</span>

      {/* Features list */}
      <ul role="list" className="mb-8 space-y-4 text-left">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center space-x-3">
            <CheckIcon className="h-5 w-5 text-primary" />
            <span dangerouslySetInnerHTML={{ __html: feature }} />
          </li>
        ))}
      </ul>

      {/* Action button */}
      {buttonHref ? (
        <Button className="w-full" asChild>
          <Link href={buttonHref}>{buttonText}</Link>
        </Button>
      ) : (
        <Button className="w-full" onClick={onButtonClick}>
          {buttonText}
        </Button>
      )}
    </div>
  )
}
