const MAX_SIDE = 1600

/** Makes a phone photo small and the right way up, so it uploads quickly on mobile data. */
export async function preparePhoto(file) {
  let picture
  try {
    picture = await createImageBitmap(file)
  } catch {
    throw new Error(`${file.name} is not a photo we can use. Choose a JPG or PNG`)
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(picture.width * scale))
  canvas.height = Math.max(1, Math.round(picture.height * scale))
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}
