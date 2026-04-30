export async function readClipboardImageDataUrl() {
  const clipboardWithRead = navigator.clipboard as Clipboard & {
    read?: () => Promise<ClipboardItem[]>
  }

  if (!clipboardWithRead.read) return null

  const items = await clipboardWithRead.read()
  for (const item of items) {
    const imageType = item.types.find((type) => type.startsWith('image/'))
    if (!imageType) continue
    const blob = await item.getType(imageType)
    return blobToDataUrl(blob)
  }
  return null
}

export function clipboardFileToDataUrl(event: React.ClipboardEvent) {
  const files = Array.from(event.clipboardData.files)
  const image = files.find((file) => file.type.startsWith('image/'))
  if (image) return blobToDataUrl(image)

  const items = Array.from(event.clipboardData.items)
  const imageItem = items.find((item) => item.type.startsWith('image/'))
  const file = imageItem?.getAsFile()
  return file ? blobToDataUrl(file) : Promise.resolve(null)
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read clipboard image'))
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(blob)
  })
}
