import { jsPDF } from "jspdf"

export async function exportToPdf(content: string, title: string) {
  const doc = new jsPDF()

  // Add title
  doc.setFontSize(16)
  doc.text(title, 20, 20)

  // Add content
  doc.setFontSize(12)
  const splitText = doc.splitTextToSize(content, 170)
  doc.text(splitText, 20, 40)

  // Download
  doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`)
}
