import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {animals} from '../src/data.js'
import {wishes} from '../src/poster.js'

const out = '预览图/画笺成品'
mkdirSync(out,{recursive:true})
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
try{
  const page = await browser.newPage({offline:true})
  page.setDefaultTimeout(5000)
  await page.goto(pathToFileURL(resolve('预览.html')).href+'#/studio')
  for(const item of animals){
    await page.locator('.subjects button').nth(item.index).click()
    await page.locator('.pair button').nth(item.index%2).click()
    await page.locator('.export').waitFor()
    assert.equal(await page.locator('#wish').inputValue(),wishes[item.id])
    const [file] = await Promise.all([page.waitForEvent('download'),page.locator('.export').click()])
    assert(file.suggestedFilename().startsWith(item.name))
    const dest = out+'/'+String(item.index+1).padStart(2,'0')+'-'+file.suggestedFilename()
    await file.saveAs(dest)
    const {width,height,format} = await sharp(dest).metadata()
    assert.deepEqual([width,height,format],[1080,1620,'png'])
    console.log(dest)
  }
}finally{await browser.close()}
