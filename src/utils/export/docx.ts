import { Document, Packer, Paragraph, TextRun } from "docx"

export async function exportToDocx(content: string, title: string) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            children: [new TextRun(content)],
          }),
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.docx`
  a.click()
  window.URL.revokeObjectURL(url)
}
