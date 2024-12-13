export async function exportToTxt(content: string, title: string) {
  const blob = new Blob([`${title}\n\n${content}`], { type: "text/plain" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.txt`
  a.click()
  window.URL.revokeObjectURL(url)
}
