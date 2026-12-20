import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import {routes,routePath} from './src/data.js'
import {readFileSync} from 'node:fs'
import {sitePath} from './scripts/location.mjs'
const prefix=sitePath()
const pages = new Set(routes)
export default defineConfig(({isPreview})=>({
  base:prefix+'/',
  appType:isPreview?'mpa':'spa',
  plugins:[vue(), {
    name:'static-directory-preview',
    configurePreviewServer(server){
      server.middlewares.use((req,res,next)=>{
        if(!req.url.startsWith(prefix+'/'))return next()
        const path=routePath(req.url.split('?')[0].slice(prefix.length))
        if(pages.has(path)) req.url=prefix+(path==='/'?'':path)+'/index.html'
        next()
      })
      return ()=>server.middlewares.use((req,res)=>{
        res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
        res.end(readFileSync('dist/404.html'))
      })
    }
  }],
  build:{ modulePreload:false, copyPublicDir:!process.argv.includes('--ssr') }
}))

