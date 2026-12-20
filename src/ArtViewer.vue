<script setup>
import { ref, nextTick } from 'vue'

defineProps({src:String, alt:String, title:String})
const modal=ref(null)
const frame=ref(null)
const enlarged=ref(false)
let hold

async function toggle(event) {
  const box=frame.value
  const image=box.firstElementChild
  const rect=image.getBoundingClientRect()
  const byPoint=event?.target===image && event.detail>0
  const x=byPoint ? (event.clientX-rect.left)/rect.width : .5
  const y=byPoint ? (event.clientY-rect.top)/rect.height : .5
  enlarged.value=!enlarged.value
  await nextTick()
  box.scrollLeft=image.clientWidth*x-box.clientWidth/2
  box.scrollTop=image.clientHeight*y-box.clientHeight/2
  box.focus({preventScroll:true})
}

function start(event) {
  if(event.button!==0 || !enlarged.value || event.pointerType!=='mouse') return
  const box=frame.value
  hold={x:event.clientX,y:event.clientY,left:box.scrollLeft,top:box.scrollTop}
  event.target.setPointerCapture(event.pointerId)
}
function drag(event) {
  if(!hold) return
  const box=frame.value
  const dx=event.clientX-hold.x, dy=event.clientY-hold.y
  if(Math.abs(dx)+Math.abs(dy)>4) hold.moved=true
  box.scrollLeft=hold.left-dx
  box.scrollTop=hold.top-dy
}
function select(event) {
  if(!hold?.moved) toggle(event)
  hold=null
}
</script>

<template>
  <button type="button" class="expand" :aria-label="'查看大图，'+title" aria-haspopup="dialog" @click="modal.showModal()">
    <slot/>
    <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></span>
  </button>
  <dialog ref="modal" :aria-label="title" @click.self="modal.close()" @close="enlarged=false; hold=null">
    <div class="panel">
      <div class="tools">
        <strong>{{ title }}</strong>
        <button type="button" @click="toggle" :aria-label="enlarged?'还原画面':'放大两倍'">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path v-if="!enlarged" d="M10 7v6"/></svg>
          {{ enlarged?'还原':'放大' }}
        </button>
        <button type="button" aria-label="关闭大图" autofocus @click="modal.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg>
        </button>
      </div>
      <div ref="frame" class="frame" tabindex="0" role="group" aria-label="画面" :class="{enlarged}"
           @pointerdown="start" @pointermove="drag" @pointercancel="hold=null" @keydown.enter.prevent="toggle">
        <img :src="src" :alt="alt" draggable="false" @click="select">
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.expand { position:relative;display:block;cursor:zoom-in }
.expand span {
  position:absolute;bottom:0;right:0;width:40px;height:40px;display:grid;place-items:center;
  background:#ffffffe0;border:1px solid #ced1c9;border-radius:50%;color:#353b37
}
.expand span svg { width:17px;height:17px }
.expand:hover span { color:var(--red);border-color:currentColor }
dialog {
  color:var(--ink);background:var(--paper);padding:0;border:0;border-radius:5px;
  max-width:96vw;max-height:96dvh;--size:min(94vw,82dvh,1050px);
}
dialog::backdrop { background:rgba(16,21,20,.79);backdrop-filter:blur(5px) }
:global(html:has(dialog[open])) { overflow:hidden }
.tools { display:flex;align-items:center;gap:.5em;padding:5px 8px 5px 18px;border-bottom:1px solid var(--line) }
.tools strong { font:600 1.2rem var(--serif);letter-spacing:.08em;margin-right:auto }
.tools button { display:flex;align-items:center;justify-content:center;gap:.3em;min-width:44px;height:44px }
.tools button:focus-visible,.frame:focus-visible { outline-offset:-3px }
.frame { width:var(--size);height:var(--size);overflow:auto;overscroll-behavior:contain }
.frame img { display:block;width:100%;height:auto;mix-blend-mode:multiply;cursor:zoom-in;user-select:none }
.enlarged img { width:200%;max-width:none;cursor:grab }
.enlarged img:active { cursor:grabbing }
@media(max-height:520px) { dialog { --size:min(94vw,96dvh - 58px) } }
</style>
