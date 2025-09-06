import { useThemeAnimation } from "@space-man/react-theme-animation"
import { useEffect } from "react"

export default function RefundPolicy() {
  const { setTheme, theme } = useThemeAnimation()

  // Force light theme
  useEffect(() => {
    const previousTheme = theme
    setTheme("light")

    // Restore the previous theme when component unmounts
    return () => {
      if (previousTheme) {
        setTheme(previousTheme)
      }
    }
  }, [])

  return (
    <div className="prose prose-lg mx-auto px-4 py-8">
      <h1>Epic Script – Refund Policy</h1>
      <p>
        <strong>Last updated:</strong> July 9, 2025
      </p>

      <p>
        This Refund Policy describes how refunds are handled by DANIEL MARQUES
        PINTO CONSULTORIA EM TECNOLOGIA DA INFORMACAO LTDA, doing business as
        EpicScript (“EpicScript”, “we”, “us”, or “our”).
      </p>

      <p>
        We want you to be happy with your purchase. If you are not satisfied
        with your subscription, you may request a refund within 7 days of your
        initial purchase.
      </p>

      <h2>How to request a refund</h2>
      <p>
        - No email or special request is needed. <br />
        - Simply click the cancel button inside your Epic Script account within
        7 days of your purchase. <br />- If you cancel within this 7-day period,
        your subscription will be automatically refunded to your original
        payment method.
      </p>

      <p>
        After 7 days from the purchase date, all payments are non-refundable.
      </p>

      <p>
        This refund policy applies only to your first subscription purchase.
        Renewals and subsequent charges are non-refundable.
      </p>

      <p>
        If you have any questions about this Refund Policy, please contact us at{" "}
        <a href="mailto:epicscriptapp@gmail.com">epicscriptapp@gmail.com</a>.
      </p>
    </div>
  )
}
