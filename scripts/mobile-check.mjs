import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
import sharp from 'sharp'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const server=await preview({preview:{host:'127.0.0.1',port:4183}})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
const out='预览图/手机实景'
mkdirSync(out,{recursive:true})
mkdirSync('.tmp',{recursive:true})
try{
  for(const [width,height,offline=false] of [[390,844],[320,568],[430,932],[667,375],[375,812,true]]){
    const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'})
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const tap=async s=>p.locator(s).tap()
    const tab=async i=>p.locator('.destinations a').nth(i).tap()
    async function visible(selector){
      await p.waitForFunction(selector=>{
        const el=document.querySelector(selector)
        if(!el)return false
        const {top,bottom,left,width,height}=el.getBoundingClientRect()
        const bar=document.querySelector('.destinations').getBoundingClientRect()
        return top>=-1&&bottom<=bar.top+1&&el.contains(document.elementFromPoint(left+width/2,top+height/2))
      },selector).catch(async()=>{
        console.log(selector,await p.locator(selector).boundingBox(),await p.locator('.destinations').boundingBox())
        throw Error('Not visible above navigation: '+selector)
      })
    }
    async function snap(name){
      await p.evaluate(()=>document.fonts.ready)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name)
      if(width===390||width===320){
        const path=width===390?out+'/'+name+'.png':'.tmp/narrow-'+name+'.png'
        await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
        await p.screenshot({path,scale:width===390?'device':'css'})
      }
    }
    await p.goto(offline?pathToFileURL(resolve('预览.html')).href:server.resolvedUrls.local[0])
    await p.locator('#card-rat').waitFor()
    assert(await p.locator('.destinations a').evaluateAll(els=>els.length===5&&els.every(el=>{
      const r=el.getBoundingClientRect()
      return r.width>=44&&r.height>=44&&r.bottom<=innerHeight+1
    })))
    await snap('首页')
    await p.evaluate(()=>scrollTo(0,document.body.scrollHeight))
    await visible('footer button')
    await tap('#card-pig .card-link')
    await p.waitForSelector('.flip')
    await tap('.flip button')
    await p.waitForSelector('.tiles')
    assert.equal(await p.locator('.tiles a').count(),12)
    assert.equal(await p.locator('.tiles [aria-current]').innerText(),'亥猪')
    await p.evaluate(()=>Promise.all([...document.querySelectorAll('.tiles img')].map(i=>i.decode())))
    await snap('切换生肖')
    await tap('.tiles [aria-current]')
    await p.locator('dialog[open]').waitFor({state:'detached'})
    await tap('.flip button')
    await p.locator('.tiles a').nth(4).tap()
    await p.waitForFunction(()=>document.title.includes('辰龙'))
    assert(await p.locator('figcaption').evaluate(el=>el.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+1))
    await snap('辰龙')
    await tap('.portrait .expand')
    await p.getByRole('button',{name:'放大两倍'}).tap()
    await p.locator('.frame.enlarged').waitFor()
    await p.getByRole('button',{name:'关闭大图'}).tap()
    await tap('.read')
    await p.waitForFunction(()=>document.activeElement===document.querySelector('.story'))
    await p.getByRole('button',{name:'放大正文'}).tap()
    await snap('故事阅读')
    await tap('.more a:nth-child(2)')
    await p.waitForSelector('#card-dragon')
    await visible('#card-dragon')
    await tap('#card-dragon .card-link')
    await tap('.save')
    await tab(4)
    await p.locator('.shelf-grid').waitFor()
    assert.equal(await p.locator('.shelf-grid h2').innerText(),'辰龙')
    await snap('收藏')
    await tab(1)
    await p.locator('.result-links').waitFor()
    await p.getByLabel('公历年',{exact:true}).selectOption('2024')
    await p.getByLabel('月',{exact:true}).selectOption('12')
    await p.getByLabel('日',{exact:true}).selectOption('31')
    await snap('查询')
    await tap('.result-links a:last-child')
    await p.locator('.export').waitFor()
    await snap('画笺')
    await p.locator('#wish').fill('岁岁安康')
    await p.keyboard.press('Enter')
    assert(await p.locator('#signature').evaluate(el=>el===document.activeElement))
    await p.locator('#signature').fill('小满')
    await p.keyboard.press('Enter')
    await p.locator('.export').waitFor()
    await tab(3)
    assert.equal(await p.locator('#signature').inputValue(),'小满')
    await tap('.output .secondary')
    await p.waitForSelector('dialog[open]')
    await tap('dialog[open] button')
    await p.locator('.export').scrollIntoViewIfNeeded()
    await visible('.export')
    await snap('画笺落款')
    await tab(2)
    await p.waitForSelector('.options')
    await p.locator('.options button').first().tap()
    await visible('.explain button')
    await snap('答题解析')
    await tap('.explain button')
    await p.waitForSelector('.tracks i:nth-child(2).active')
    assert.deepEqual(errors,[])
    console.log(width,height,offline?'offline':'web','touch navigation, selection, reading, return, studio, calendar and quiz passed')
    await p.close()
  }
  const panels=await Promise.all(['首页','辰龙','切换生肖'].map(async(name,i)=>({
    input:await sharp(out+'/'+name+'.png').resize(476).png().toBuffer(),left:30+i*502,top:30
  })))
  await sharp({create:{width:1540,height:1090,channels:3,background:'#dfe3de'}})
    .composite(panels).png().toFile('预览图/手机端总览.png')
}finally{await browser.close();server.httpServer.close()}
