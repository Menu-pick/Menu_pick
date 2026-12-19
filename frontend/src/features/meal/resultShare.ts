export type SharedMeal = { name: string; image: string }

// Shared links carry a snapshot, so they also work without room credentials or local storage.
export function readSharedMeal(search: string): SharedMeal | undefined {
  const params = new URLSearchParams(search)
  const name = params.get('menu')?.trim().slice(0, 100)
  const image = params.get('image') ?? ''
  if (!name || !/^\/(?:images\/menus|figma)\/[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp)$/.test(image) || image.includes('..')) return undefined
  return { name, image }
}

export function sharedMealUrl(meal: SharedMeal) {
  const params = new URLSearchParams({ menu: meal.name, image: meal.image })
  return `${window.location.origin}/share?${params}`
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('공유 이미지를 불러오지 못했어요.'))
    image.src = src
  })
}

// Render the same 310 × 245 Figma preview card at 3× resolution for downloading.
export async function saveMealImage(meal: SharedMeal) {
  await Promise.all([document.fonts.load('25px Jua'), document.fonts.load('12px "Noto Sans KR"')])
  const [photo, cutlery] = await Promise.all([loadImage(meal.image), loadImage('/figma/share/cutlery.svg')])
  const canvas = document.createElement('canvas')
  canvas.width = 930
  canvas.height = 735
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('이미지 저장을 지원하지 않는 브라우저예요.')
  ctx.scale(3, 3)
  ctx.fillStyle = '#fffdf9'
  ctx.fillRect(0, 0, 310, 245)
  ctx.strokeStyle = '#e8d7ca'
  ctx.beginPath()
  ctx.roundRect(.5, .5, 309, 244, 22)
  ctx.stroke()
  ctx.save()
  ctx.shadowColor = '#00000040'
  ctx.shadowBlur = 2
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(112, 31, 86, 95, 3)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.clip()
  const ratio = Math.max(86 / photo.naturalWidth, 95 / photo.naturalHeight)
  const width = photo.naturalWidth * ratio
  const height = photo.naturalHeight * ratio
  ctx.drawImage(photo, 155 - width / 2, 78.5 - height / 2, width, height)
  ctx.restore()
  ctx.fillStyle = '#4b2f24'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '25px Jua'
  ctx.fillText(meal.name, 155, 157.5, 270)
  ctx.fillStyle = '#e8d7ca'
  ctx.fillRect(34, 189, 85, 1)
  ctx.fillRect(191, 189, 85, 1)
  ctx.drawImage(cutlery, 146, 179, 19, 21)
  ctx.font = '12px "Noto Sans KR"'
  ctx.fillStyle = '#907b70'
  ctx.fillText('오늘의 한끼가 정해졌어요.', 155, 220.5)
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('이미지를 저장하지 못했어요.')), 'image/png'))
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `밥픽-${meal.name.replace(/[\\/:*?"<>|]/g, '')}.png`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
