import {renderToString} from 'vue/server-renderer'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {routes,page} from '../src/data.js'
import {renderApp} from '../.ssr/entry.js'
import {head,siteOrigin,siteFiles} from './site.mjs'
import {sitePath} from './location.mjs'

const base=siteOrigin(process.env.SITE_URL)
await siteFiles(base)
const template=readFileSync('dist/index.html','utf8')
for(const path of [...routes,'/404']){
  const {title}=page(path)
  const body=await renderToString(renderApp(path))
  const html=template.replace(/<title>.*?<\/title>/,()=>'<title>'+title.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</title>')
    .replace('<meta name="description" content="十二辰">',()=>head(path,base))
    .replace('<div id="app"></div>',()=>'<div id="app">'+body+'</div>')
  if(path==='/404')writeFileSync('dist/404.html',html)
  else {
    mkdirSync('dist'+path,{recursive:true})
    writeFileSync('dist'+path.replace(/\/$/,'')+'/index.html',html)
  }
}

// A self-contained local edition with hash navigation.
const readAsset=ext=>readFileSync('dist/assets/'+readdirSync('dist/assets').find(x=>x.endsWith(ext)),'utf8')
const data=(path,type)=>'data:'+type+';base64,'+readFileSync('dist'+path).toString('base64')
const files=Object.fromEntries(readdirSync('dist/art').map(f=>['/art/'+f,data('/art/'+f,'image/webp')]))
const prefix=sitePath()
const style=readAsset('.css').replaceAll(prefix+'/fonts/brush.woff2',data('/fonts/brush.woff2','font/woff2')).replaceAll(prefix+'/art/river.webp',files['/art/river.webp'])
delete files['/art/river.webp']
files.seal=data('/seal.svg','image/svg+xml')
const code=readAsset('.js')
const local=template.replace(/<link[^>]*>|<script[^>]*><\/script>/g,'')
  .replace('</head>',()=>'<meta name="robots" content="noindex"><style>'+style+'</style></head>')
  .replace(/<noscript><p .*?<\/noscript>/,'<noscript><p>请用支持 JavaScript 的浏览器打开离线图鉴。</p></noscript>')
  .replace('</body>',()=>'<script type="module">window.localArt='+JSON.stringify(files)+';\n'+code+'<\/script></body>')
const offline=local+'\n<!--'+readFileSync('public/fonts/OFL.txt','utf8')+'-->'
writeFileSync('预览.html',offline)
mkdirSync('dist/downloads',{recursive:true})
writeFileSync('dist/downloads/shierchen.html',offline)
console.log(routes.length+' pages · '+(base||'未指定 SITE_URL，跳过域名相关标记和站点地图'))
