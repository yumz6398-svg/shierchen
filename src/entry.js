import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import './style.css'
import './tools.css'
import './mobile.css'
import './print.css'
import {page,routePath} from './data.js'

export const renderApp = path => createSSRApp(App, {path,offline:false})

if (!import.meta.env.SSR) {
  const offline = !!window.localArt
  // Hide the fixed tabs only when the on-screen keyboard reduces the visible area.
  const viewport=window.visualViewport
  function updateKeyboard(){
    const editing=document.activeElement?.matches('input,textarea')
    const open=editing && viewport && viewport.scale===1 && innerHeight-viewport.height>100
    document.documentElement.classList.toggle('keyboard-open',!!open)
  }
  viewport?.addEventListener('resize',updateKeyboard)
  document.addEventListener('focusin',updateKeyboard)
  document.addEventListener('focusout',()=>requestAnimationFrame(updateKeyboard))
  function mount() {
    const base=import.meta.env.BASE_URL
    const pathname=location.pathname.startsWith(base) ? location.pathname.slice(base.length-1) : location.pathname
    const path = routePath(offline ? location.hash.slice(1).split('?')[0] : pathname)
    const info=page(path)
    document.title=info.title
    document.querySelector('meta[name="description"]').content=info.description
    const root=document.getElementById('app')
    const app = root.hasChildNodes() ? renderApp(path) : createApp(App,{path,offline})
    app.mount(root)
    return app
  }
  let current=mount()
  if(offline) {
    // Save the reading position for each history entry, including visits to the same animal.
    history.scrollRestoration='manual'
    const remember=()=>history.replaceState({...history.state,y:window.scrollY},'')
    document.addEventListener('click',event=>{
      if(event.target.closest('a[href^="#/"], .bar button')) remember()
    },true)
    window.addEventListener('hashchange',()=>{
      const y=history.state?.y ?? 0
      current.unmount()
      current=mount()
      window.scrollTo(0,y)
      document.querySelector('main')?.focus({preventScroll:true})
    })
  }
}
