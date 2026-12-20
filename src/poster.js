// 预设题词为本站创作，按生肖与通用祝词组合。
export const wishes = {
  rat:'灵鼠衔福，岁岁丰盈', ox:'耕春有望，秋实满仓',
  tiger:'虎啸山林，万事生风', rabbit:'月满人圆，喜乐长安',
  dragon:'云起龙腾，前程万里', snake:'灵蛇迎春，万象更新',
  horse:'春风得意，一马当先', goat:'三阳开泰，和气盈门',
  monkey:'灵猴献瑞，好事成双', rooster:'金鸡报晓，吉光满庭',
  dog:'忠犬守家，四季平安', pig:'福满家门，岁岁有余'
}
export const common = ['山河远阔，所行皆坦途','愿有清风常相伴','岁岁无忧，日日有喜']

export async function decodeArt(src) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export function compose({paper, animal, name, wish, signed, tall, preset}) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = tall ? 1920 : 1620
  const ctx = canvas.getContext('2d')
  ctx.drawImage(paper, 0, 0, canvas.width, canvas.height)
  const dy = tall ? 248 : 0
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(animal, 110, 290+dy, 752, 752)
  ctx.restore()

  const brush = 'Brush, KaiTi, "Songti SC", serif'
  const regular = 'KaiTi, "STKaiti", "Songti SC", SimSun, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#1d2522'
  ctx.font = '150px '+brush
  ctx.fillText(name[0], 915, 152+dy)
  ctx.fillText(name[1], 915, 310+dy)

  ctx.save()
  ctx.translate(913, 469+dy)
  ctx.rotate(-.045)
  ctx.fillStyle = '#ae3526'
  ctx.beginPath()
  ctx.roundRect(-26,-68,52,136,6)
  ctx.fill()
  ctx.strokeStyle = ctx.fillStyle = '#fff8e8'
  ctx.lineWidth = 2
  ctx.strokeRect(-21,-63,42,126)
  ctx.font = '37px '+brush
  Array.from('十二辰').forEach((ch,i)=>ctx.fillText(ch,0,(i-1)*39))
  ctx.restore()

  // Keep custom text in a single typeface, including characters outside the brush subset.
  if(wish){
    const text = preset ? wish.replace('，','　') : wish
    const family = preset ? brush : regular
    ctx.font = '70px '+family
    const size = Math.min(70,Math.floor(70*880/ctx.measureText(text).width))
    ctx.font = size+'px '+family
    ctx.fillText(text,540,1120+dy,880)
  }
  if(signed){
    ctx.font = '40px '+regular
    ctx.fillStyle = '#794034'
    const y = (wish ? 1220 : 1120)+dy
    ctx.fillText(signed,540,y,350)
    const inset = Math.min(ctx.measureText(signed).width/2,175)+26
    ctx.strokeStyle = '#a26952'
    ctx.lineWidth = 2
    for(const side of [-1,1]){
      ctx.beginPath()
      ctx.moveTo(540+side*inset,y)
      ctx.lineTo(540+side*(inset+58),y)
      ctx.stroke()
    }
  }
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error('PNG')), 'image/png'))
}
