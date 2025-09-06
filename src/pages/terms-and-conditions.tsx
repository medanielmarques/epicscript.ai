import { useThemeAnimation } from "@space-man/react-theme-animation"
import Link from "next/link"
import { useEffect } from "react"

export default function TermsAndConditions() {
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
      <h1>Epic Script – Terms of Service</h1>
      <p>
        <strong>Last updated:</strong> July 9, 2025
      </p>

      <p>
        These Terms of Service (the “Terms”), in conjunction with our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>, constitute the
        entire Agreement between DANIEL MARQUES PINTO CONSULTORIA EM TECNOLOGIA
        DA INFORMACAO LTDA, doing business as EpicScript (“EpicScript”, “we”,
        “us”, or “our”) and you (“you”, “your” or the “User”). These Terms
        govern your use of the epicscript.ai website, the EpicScript web
        application, and the EpicScript services (collectively, the “Service”).
      </p>

      <p>
        By using the Service, you acknowledge that you have read and agreed to
        these Terms, so please read them carefully. We may update these Terms
        from time to time. Unless otherwise required by law, we will notify you
        before making such changes and give you an opportunity to review them
        before they go into effect. Once any updated Terms are in effect, you
        will be bound by them if you continue to use the Service. If you do not
        agree to our updated Terms, you can delete your account at any time.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        By using Epic Script, you confirm you are at least 18 years old or have
        reached the legal age of majority in your country of residence. If you
        are under 18, you are not permitted to use the Service.
      </p>

      <h2>2. Description of Services</h2>
      <p>
        Epic Script provides AI-powered tools for content creators, including
        research assistance, scriptwriting, speech suggestions, teleprompter
        features, and content planning. Epic Script is offered as a subscription
        service with monthly or annual plans.
      </p>

      <h2>3. Accounts</h2>
      <p>
        You are responsible for maintaining the security of your account. You
        may not share or transfer your account. You are responsible for all
        activity under your account.
      </p>

      <h2>4. Prohibited Uses</h2>
      <p>You agree not to:</p>
      <ul>
        <li>
          Use the Service to advertise or sell goods/services unrelated to Epic
          Script.
        </li>
        <li>Sell or transfer your account.</li>
        <li>Upload or share illegal, abusive, or infringing content.</li>
        <li>
          Use the Service to impersonate others, harass, or violate any law.
        </li>
      </ul>

      <h2>5. User Feedback & Contributions</h2>
      <p>
        Epic Script offers a public feedback board where you can post
        suggestions and vote on features. By posting feedback, you grant Epic
        Script a worldwide, non-exclusive, royalty-free license to use, display,
        and incorporate your suggestions into the Service.
      </p>

      <h2>6. AI Content</h2>
      <p>
        Epic Script uses artificial intelligence to generate scripts.
        AI-generated content may contain errors or inaccuracies. You acknowledge
        and agree that you are solely responsible for reviewing, editing, and
        verifying the accuracy and suitability of any generated scripts before
        using them.
      </p>

      <h2>7. Fees & Payments</h2>
      <p>
        Epic Script is a paid service offered through monthly or annual
        subscriptions. Subscriptions automatically renew unless canceled prior
        to the renewal date. All payments are non-refundable due to costs
        associated with AI processing and infrastructure.
      </p>

      <h2>8. Privacy</h2>
      <p>
        Your privacy is important to us. By using Epic Script, you consent to
        our collection and processing of personal information, including name,
        email, payment details, and usage data, solely for the purpose of
        providing and improving the Service.
      </p>

      <h2>9. Third-Party Links</h2>
      <p>
        Our website may contain links to third-party sites, including feedback
        platforms or social media. We do not control and are not responsible for
        the content or practices of these sites.
      </p>

      <h2>10. Disclaimer</h2>
      <p>
        The Service is provided “as is” without warranties of any kind. Epic
        Script disclaims all warranties, express or implied, including
        merchantability and fitness for a particular purpose. Use the Service at
        your own risk.
      </p>

      <h2>11. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, Epic Script shall not be liable
        for any indirect, incidental, special, consequential, or punitive
        damages, or for lost profits or revenues, arising out of your use or
        inability to use the Service.
      </p>

      <h2>12. Dispute Resolution</h2>
      <p>
        Before initiating legal proceedings, you agree to attempt to resolve
        disputes through informal negotiation for 30 days. If unresolved,
        disputes shall be settled by binding arbitration in São Paulo, Brazil,
        in English, with one arbitrator, under Brazilian law.
      </p>

      <h2>13. Changes</h2>
      <p>
        We may modify these Terms at any time. Changes will be effective upon
        posting. Continued use of the Service after changes means you accept the
        new Terms.
      </p>

      <h2>14. Contact</h2>
      <p>
        For questions about these Terms, contact us at{" "}
        <a href="mailto:epicscriptapp@gmail.com">epicscriptapp@gmail.com</a>.
      </p>
    </div>
  )
}
