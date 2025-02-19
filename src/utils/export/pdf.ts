import { jsPDF } from "jspdf"

export async function exportToPdf(content: string, title: string) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 20

  // Add title to first page
  doc.setFontSize(16)
  doc.text(title, margin, margin)

  // Configure content text
  doc.setFontSize(12)
  const textWidth = pageWidth - 2 * margin
  const splitText = doc.splitTextToSize(content, textWidth)

  // Calculate line height
  const lineHeight = doc.getFontSize() * 1.15

  // Start content below title
  let currentY = margin + 20

  // Add content with pagination
  for (let i = 0; i < splitText.length; i++) {
    if (currentY > pageHeight - margin) {
      doc.addPage()
      currentY = margin
    }

    doc.text(splitText[i], margin, currentY)
    currentY += lineHeight
  }

  // Download
  doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`)
}
