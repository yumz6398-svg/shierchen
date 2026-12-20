import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {animals} from '../src/data.js'
import {checkTools,verifyData} from './feature-check.mjs'
verifyData()
const server=await preview({preview:{host:'127.0.0.1',port:4181}})
const base=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
try{
const p=await browser.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,130))})
p.setDefaultTimeout(4500)
mkdirSync('预览图',{recursive:true})
async function snap(file){
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))
  })
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file)
  const layout=await p.evaluate(()=>{
    const issues=[]
    const time=document.querySelector('.hours dd span')
    if(time){
      const text=getComputedStyle(time)
      if(text.fontSize!==getComputedStyle(time.parentNode).fontSize ||
         time.offsetHeight>parseFloat(text.lineHeight)+1) issues.push('clock size or wrapping')
      const cells=[...document.querySelectorAll('.attributes > div')]
      for(const cell of cells) if(cell.scrollWidth>cell.clientWidth+1) issues.push(cell.textContent)
    }
    for(const line of document.querySelectorAll('figcaption,.legend span')){
      const range=document.createRange()
      range.selectNodeContents(line)
      if(range.getBoundingClientRect().height>parseFloat(getComputedStyle(line).lineHeight)+1)
        issues.push('wrapped '+line.textContent)
    }
    return issues
  })
  assert.deepEqual(layout,[],file || p.url())
  // Place the fixed tab bar at the end of a full-document capture. Viewport shots use the live position.
  if(file)await p.screenshot({path:'预览图/'+file+'.png',fullPage:true,
    style:'@media(max-width:740px){#app{position:relative}.destinations{position:absolute}}'})
}
async function testReading(){
  await p.locator('.expand').click()
  const dialog=p.locator('dialog[open]')
  await dialog.waitFor()
  await p.getByRole('button',{name:'放大两倍'}).click()
  const frame=p.locator('.frame.enlarged')
  assert(await frame.evaluate(el=>el.scrollWidth>=el.clientWidth*1.95))
  const before=await frame.evaluate(el=>el.scrollLeft)
  const rect=await frame.boundingBox()
  const x=rect.x+rect.width/2, y=rect.y+rect.height/2
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+45,y+30,{steps:5})
  await p.mouse.up()
  assert(await frame.evaluate(el=>el.scrollLeft)<before)
  await p.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await p.locator('.read').click()
  await p.waitForFunction(()=>document.activeElement===document.querySelector('.story'))
  const font=()=>p.locator('.story p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
  const start=await font()
  const plus=p.getByRole('button',{name:'放大正文'})
  const minus=p.getByRole('button',{name:'缩小正文'})
  await plus.click()
  await plus.click()
  assert(await font()>start)
  await snap()
  await minus.click()
  await minus.click()
  assert.equal(await font(),start)
  await p.locator('footer button').click()
  await p.waitForFunction(()=>window.scrollY===0)
}
await p.emulateMedia({reducedMotion:'reduce'})
for(const width of [1440,390,320,360,375,414,470,541,740,741,768,900,960,961,1024,1280,1920]){
  await p.setViewportSize({width,height:900})
  await p.goto(base)
  const key=width===1440?'电脑':width===390?'手机':''
  await snap(key&&key+'首页')
  assert(await p.locator('.bar nav a').evaluateAll(nodes=>nodes.every(a=>a.offsetHeight<=(innerWidth<=740?64:45))),'navigation wraps at '+width)
  if(key || width===320 || width===768)await checkTools(p,snap)
  assert.equal(await p.locator('.card').count(),12)
  await p.locator('.card-link').nth(4).focus()
  await p.keyboard.press('Enter')
  await p.waitForSelector('.facts')
  assert((await p.locator('meta[property="og:title"]').getAttribute('content')).includes('辰龙'))
  await snap(key&&key+'辰龙')
  if(key || width===320) await testReading()
  assert.equal(await p.locator('.index [aria-current]').innerText(),'辰龙')
  await p.locator('.bar nav a').last().click()
  await p.waitForSelector('.about')
  assert.equal(await p.locator('.credits dt').count(),4)
  await snap(key&&key+'关于')
  for(const id of ['rat','pig']){
    await p.goto(base+'zodiac/'+id)
    await snap(key&&key+(id==='rat'?'子鼠':'亥猪'))
  }
  console.log(width,'passed')
}
await p.goto(base+'zodiac/rat/')
for(const a of animals){
  await p.waitForSelector('.facts')
  assert.equal(await p.locator('.index [aria-current]').innerText(),a.name)
  assert((await p.title()).includes(a.name))
  assert.equal(await p.locator('meta[property="og:description"]').getAttribute('content'),a.intro)
  await snap()
  await p.locator('.more a').last().click()
}
await p.waitForURL(base+'zodiac/rat/')
await p.locator('.more a').first().click()
await p.waitForURL(base+'zodiac/pig/')
await p.locator('.more a').nth(1).click()
await p.waitForSelector('.grid')
console.log('all pages + cycle passed')
// A 1280px-wide display at 200% page zoom has 640 CSS pixels.
const zoom=await browser.newPage({viewport:{width:640,height:440},deviceScaleFactor:2})
for (const path of ['', 'about', 'zodiac/rat', 'zodiac/pig']) {
  await zoom.goto(base+path)
  assert(await zoom.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await zoom.close()
console.log('200% viewport simulation passed')
await p.setViewportSize({width:390,height:800})
await p.goto(pathToFileURL(resolve('预览.html')).href)
await p.waitForSelector('.grid')
await snap()
await p.locator('.card').last().scrollIntoViewIfNeeded()
const pos=await p.evaluate(()=>scrollY)
assert(pos>0)
await p.locator('.card-link').last().click()
await p.waitForSelector('.facts')
await p.goBack()
await p.waitForSelector('.grid')
await p.waitForFunction(y=>Math.abs(scrollY-y)<2,pos)
await p.locator('.card-link').nth(4).click()
await p.waitForSelector('.facts')
await snap()
await testReading()
await p.locator('.bar button').click()
await p.waitForFunction(()=>!location.hash.endsWith('dragon'))
await snap()
await p.locator('.brand').click()
await p.waitForSelector('.grid')
await checkTools(p,snap,true)
assert.deepEqual(errors,[])
console.log('offline passed')
}finally{await browser.close();server.httpServer.close()}
