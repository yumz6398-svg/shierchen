import {writeFileSync,mkdirSync} from 'node:fs'
import sharp from 'sharp'
import {animals, routes, directoryPath, page} from '../src/data.js'

import {sitePath} from './location.mjs'
export {siteOrigin} from './location.mjs'

export const isPublic=path=>routes.includes(path)&&!['/collection','/settings'].includes(path)
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function head(path,base){
  const prefix=sitePath(base)
  const {title,description,animal,home}=page(path)
  const info=['<meta name="description" content="'+escape(description)+'">',
    '<style>@media(max-width:600px){:root{--river:url('+prefix+'/images/river-mobile.webp)}}</style>',
    '<link rel="manifest" href="'+prefix+'/site.webmanifest">',
    '<link rel="apple-touch-icon" href="'+prefix+'/icons/seal-180.png">']
  if(!isPublic(path)) return [...info,'<meta name="robots" content="noindex,follow">'].join('\n')
  const url=base+directoryPath(path)
  const picture='/share/'+(animal?.id||'river')+'.jpg'
  const metadata={
    'og:locale':'zh_CN','og:site_name':'十二辰','og:type':animal?'article':'website',
    'og:title':title,'og:description':description,
  }
  if(base){
    info.push('<link rel="canonical" href="'+url+'">')
    Object.assign(metadata,{'og:url':url,'og:image':base+picture,'og:image:alt':animal?.art||'十二辰水墨山水图'})
    info.push('<meta name="twitter:card" content="'+(animal?'summary':'summary_large_image')+'">')
  }
  for(const [key,value] of Object.entries(metadata)){
    info.push('<meta property="'+key+'" content="'+escape(value)+'">')
  }
  const schema={'@context':'https://schema.org','@type':animal?'Article':home?'WebSite':'WebPage',
    inLanguage:'zh-CN',name:home?'十二辰':title,description}
  if(base) Object.assign(schema,{url,image:base+picture})
  if(animal) Object.assign(schema,{headline:animal.name+' · '+animal.title,citation:animal.url,
    author:{'@type':'Organization',name:'十二辰'}})
  info.push('<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>')
  return info.join('\n')
}

export async function siteFiles(base){
  const prefix=sitePath(base)
  const save=(name,value)=>writeFileSync('dist/'+name,value)
  mkdirSync('dist/icons',{recursive:true})
  mkdirSync('dist/share',{recursive:true})
  mkdirSync('dist/images',{recursive:true})
  await sharp('public/art/river.webp').resize(1280).webp({quality:85}).toFile('dist/images/river-mobile.webp')
  const icons=[]
  for(const size of [180,192,512]){
    const path='/icons/seal-'+size+'.png'
    await sharp('public/seal.svg',{density:900}).resize(size,size).png().toFile('dist'+path)
    if(size!==180) icons.push({src:prefix+path,sizes:size+'x'+size,type:'image/png'})
  }
  save('site.webmanifest',JSON.stringify({name:'十二辰 · 十二生肖文化图鉴',short_name:'十二辰',
    description:page('/').description,lang:'zh-CN',id:prefix+'/',start_url:prefix+'/',scope:prefix+'/',display:'standalone',
    background_color:'#f8f8f4',theme_color:'#f8f8f4',icons},null,2))
  for(const id of [...animals.map(a=>a.id),'river']){
    await sharp('public/art/'+id+'.webp').jpeg({quality:88,mozjpeg:true}).toFile('dist/share/'+id+'.jpg')
  }
  if(base){
    const urls=routes.filter(isPublic).map(path=>'  <url><loc>'+escape(base+directoryPath(path))+'</loc></url>')
    save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n')
  }
  save('robots.txt','User-agent: *\nAllow: /\n'+(base?'Sitemap: '+base+'/sitemap.xml\n':''))
  if(!prefix) save('_headers',[
    '/*','  X-Content-Type-Options: nosniff','  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    '/assets/*','  Cache-Control: public, max-age=31536000, immutable',
    '/art/*','  Cache-Control: public, max-age=86400',
    '/downloads/shierchen.html','  Content-Disposition: attachment; filename="shierchen.html"',
    '  X-Robots-Tag: noindex',''
  ].join('\n'))
}
