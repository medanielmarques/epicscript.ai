import { useThemeAnimation } from "@space-man/react-theme-animation"
import { useEffect } from "react"

export default function PrivacyPolicy() {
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
      <h1>Epic Script – Privacy Policy</h1>
      <p>
        <strong>Last updated:</strong> July 9, 2025
      </p>

      <p>
        This Privacy Policy describes how DANIEL MARQUES PINTO CONSULTORIA EM
        TECNOLOGIA DA INFORMACAO LTDA, doing business as EpicScript
        (“EpicScript”, “we”, “us”, or “our”), collects, uses, and shares your
        personal information when you use the epicscript.ai website, the
        EpicScript web application, and related services (collectively, the
        “Service”).
      </p>

      <h2>Information We Collect</h2>
      <ul>
        <li>Information you provide: name, email, payment details.</li>
        <li>
          Usage data: IP address, device info, interactions with the Service.
        </li>
        <li>Content: scripts and feedback you generate or submit.</li>
      </ul>

      <h2>How We Use Information</h2>
      <p>We use your data to:</p>
      <ul>
        <li>Provide and maintain the Service.</li>
        <li>Process payments.</li>
        <li>Communicate with you.</li>
        <li>Improve and develop new features.</li>
      </ul>

      <h2>Information Sharing</h2>
      <p>
        We do not sell your personal information. We may share data with service
        providers (e.g., payment processors) who help operate the Service, only
        to the extent necessary.
      </p>

      <h2>Data Security</h2>
      <p>
        We implement reasonable measures to protect your information, but cannot
        guarantee absolute security.
      </p>

      <h2>Your Rights</h2>
      <p>
        Under applicable laws, you may request access, correction, or deletion
        of your personal information by contacting{" "}
        <a href="mailto:epicscriptapp@gmail.com">epicscriptapp@gmail.com</a>.
      </p>

      <h2>Children’s Privacy</h2>
      <p>
        Epic Script is not intended for children under 18. We do not knowingly
        collect data from minors.
      </p>

      <h2>Changes to this Privacy Policy</h2>
      <p>
        We may update this Policy. Continued use of the Service after updates
        means you accept the changes.
      </p>
    </div>
  )
}
