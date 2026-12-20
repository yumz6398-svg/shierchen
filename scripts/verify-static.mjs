import {existsSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {routes,directoryPath} from '../src/data.js'
import {siteOrigin,isPublic} from './site.mjs'
import {sitePath} from './location.mjs'
const prefix=sitePath()
function localFile(path){
  assert(path.startsWith(prefix+'/'),path)
  return 'dist'+path.slice(prefix.length)
}

const read=file=>readFileSync('dist/'+file,'utf8')
const manifest=JSON.parse(read('site.webmanifest'))
assert.equal(manifest.scope,prefix+'/')
for(const icon of manifest.icons)assert(existsSync(localFile(icon.src)))
assert.equal(read('downloads/shierchen.html'),readFileSync('预览.html','utf8'))
const canonical=read('index.html').match(/rel="canonical" href="([^"]+)"/)?.[1]
const origin=siteOrigin(canonical)
if(process.env.SITE_URL)assert.equal(origin,siteOrigin(process.env.SITE_URL))
const titles=new Set()
for(const path of [...routes,'/404']){
  const url=directoryPath(path)
  const html=read(path==='/404'?'404.html':url.slice(1)+'index.html')
  const title=html.match(/<title>(.+?)<\/title>/)[1]
  assert(!titles.has(title))
  titles.add(title)
  assert.equal(html.includes('content="noindex,follow"'),!isPublic(path))
  for(const [,ref] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)){
    const {pathname:local,hash}=new URL(ref,'https://localhost')
    const file=localFile(local)+(local.endsWith('/')?'index.html':'')
    assert(existsSync(file),ref)
    if(hash) assert(readFileSync(file,'utf8').includes('id="'+hash.slice(1)+'"'),ref)
  }
  if(!isPublic(path))continue
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  if(origin){
    assert.equal(schema.url,origin+url)
    assert(existsSync(localFile(new URL(schema.image).pathname)))
    assert(html.includes('rel="canonical" href="'+schema.url+'"'))
    assert(html.includes('property="og:image" content="'+schema.image+'"'))
  }
}
if(origin){
  const links=[...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>m[1])
  assert.deepEqual(links,routes.filter(isPublic).map(p=>origin+directoryPath(p)))
  assert(read('robots.txt').includes(origin+'/sitemap.xml'))
}else assert(!existsSync('dist/sitemap.xml'))
console.log('Site files, metadata and internal links passed',origin||'(no domain)')

