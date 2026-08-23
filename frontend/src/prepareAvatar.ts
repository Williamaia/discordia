/** Crop to square and export a crisp 512px JPEG for avatars. */
export async function prepareAvatarFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione uma imagem (JPG, PNG, WEBP ou GIF).')
  }

  const bitmap = await createImageBitmap(file)
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('Não foi possível processar a imagem.')
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size)
  bitmap.close()

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result)
        else reject(new Error('Falha ao gerar avatar.'))
      },
      'image/jpeg',
      0.92,
    )
  })

  return new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
}
