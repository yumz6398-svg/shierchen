import {preview} from 'vite'
import {chromium} from 'playwright-core'
import {readFileSync,mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {animals} from '../src/data.js'
import './verify-static.mjs'
const read=file=>readFileSync('dist/'+file,'utf8')

const server=await preview({preview:{host:'127.0.0.1',port:4182}})
const root=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
try{
  mkdirSync('预览图',{recursive:true})
  mkdirSync('.tmp/print',{recursive:true})
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text())})
  p.setDefaultTimeout(5000)
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
    Object.defineProperty(navigator,'share',{value:async data=>window.shared=data})
  })
  const open=async path=>{const response=await p.goto(root+path);assert.equal(response.status(),200,path)}
  const missing=await p.goto(root+'zodiac/unknown/')
  assert.equal(missing.status(),404)
  await p.locator('.not-found').waitFor()
  await p.locator('.not-found .primary').click()
  await p.waitForSelector('.grid')
  await open('zodiac/dragon/index.html?from=private')
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  assert(await p.locator('main').evaluate(el=>el===document.activeElement))
  await p.locator('.save').click()
  await p.getByText('复制链接',{exact:true}).click()
  assert.equal(await p.evaluate(()=>window.copied),root+'zodiac/dragon/')
  await p.getByText('分享',{exact:true}).click()
  assert.equal(await p.evaluate(()=>window.shared.url),root+'zodiac/dragon/')
  await p.locator('footer a').nth(1).click()
  const toggle=p.getByRole('switch')
  await toggle.click()
  await open('zodiac/rabbit/')
  await open('collection/')
  await p.locator('.filters button').last().click()
  assert.equal(await p.locator('.card').count(),1)
  assert.equal(await p.locator('.card h2').innerText(),'辰龙')
  await open('settings/')
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('.download').click()])
  assert.equal(readFileSync(await dl.path(),'utf8'),read('downloads/shierchen.html'))
  await p.evaluate(()=>localStorage.setItem('unrelated','kept'))
  await p.getByText('清除数据',{exact:true}).click()
  await p.getByText('取消',{exact:true}).click()
  assert((await p.locator('.preferences').innerText()).includes('已收藏 1 幅'))
  await p.getByText('清除数据',{exact:true}).click()
  await p.getByText('确认清除',{exact:true}).click()
  const remaining=await p.evaluate(()=>({...localStorage}))
  assert.deepEqual(remaining,{'shierchen.paused':'true',unrelated:'kept'})
  await toggle.click()
  await open('zodiac/ox/')
  await open('settings/')
  assert((await p.locator('.preferences').innerText()).includes('最近浏览 1 幅'))
  await p.evaluate(()=>{window.print=()=>{window.bookReady=true}})
  await p.getByText('打印全册',{exact:true}).click()
  await p.waitForFunction(()=>window.bookReady)
  const book=await p.pdf({path:'预览图/十二辰-水墨图鉴.pdf',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true})
  assert.equal(book.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,12)
  await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
  await p.locator('.print-book').waitFor({state:'detached'})
  console.log('404, index.html, keyboard, share payload, history controls and download passed')
  for(const width of [1440,390,320]){
    await p.setViewportSize({width,height:844})
    for(const path of ['settings/','zodiac/dragon/','']){
      await open(path)
      await p.evaluate(()=>document.fonts.ready)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(path==='settings/' && width>320)
        await p.screenshot({path:'预览图/'+(width===390?'手机':'电脑')+'使用与隐私.png',fullPage:true,
          style:'@media(max-width:740px){#app{position:relative}.destinations{position:absolute}}'})
      if(!path&&width===390){
        const images=await p.evaluate(()=>performance.getEntriesByType('resource').filter(i=>i.name.includes('river')).map(i=>i.name))
        assert.deepEqual(images,[root+'images/river-mobile.webp'])
      }
    }
  }
  await p.setViewportSize({width:1280,height:900})
  for(const a of animals){
    await open(a.path.slice(1)+'/')
    await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.portrait img').decode()})
    const pdf=await p.pdf({path:'.tmp/print/'+a.id+'.pdf',preferCSSPageSize:true,printBackground:true})
    const count=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
    assert.equal(count,1,'print '+a.id)
  }
  console.log('All 12 animal articles fit one A4 sheet each')
  await p.goto(pathToFileURL(resolve('预览.html')).href+'#/zodiac/dragon')
  await p.getByText('复制简介',{exact:true}).click()
  assert((await p.evaluate(()=>window.copied)).includes('画龙点睛'))
  await p.getByText('分享',{exact:true}).click()
  assert(!('url' in await p.evaluate(()=>window.shared)))
  await p.locator('footer a').nth(1).click()
  await p.evaluate(()=>{window.print=()=>{window.bookReady=true}})
  await p.getByText('打印全册',{exact:true}).click()
  await p.waitForFunction(()=>window.bookReady)
  assert.equal(await p.locator('.print-book img').count(),12)
  await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
  assert.equal(await p.title(),'使用与隐私 | 十二辰')
  assert.deepEqual(errors,[])
  const staticPage=await browser.newPage({javaScriptEnabled:false})
  await staticPage.goto(root+'zodiac/dragon/')
  assert.equal(await staticPage.locator('.story h2').innerText(),'画龙点睛')
  assert(await staticPage.locator('.portrait .expand img').isVisible())
  console.log('Offline sharing and no-script reading passed')
}finally{await browser.close();server.httpServer.close()}
