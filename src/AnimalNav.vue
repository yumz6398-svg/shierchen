<script setup>
import {ref} from 'vue'
import {animals} from './data.js'
const props=defineProps({current:Object,near:Function,href:Function,art:Function})
const sheet=ref(null)
const loaded=ref(false)
function show(){
  loaded.value=true
  sheet.value.showModal()
}
function choose(event,item){
  if(item===props.current)event.preventDefault()
  sheet.value.close()
}
</script>

<template>
  <nav class="index" aria-label="切换生肖">
    <a v-for="item in animals" :key="item.id" :aria-current="item===current?'page':null" :href="href(item.path)">{{ item.name }}</a>
  </nav>
  <nav class="flip" aria-label="翻阅图鉴">
    <a :href="href(near(-1).path)" :aria-label="'上一幅，'+near(-1).name">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>{{near(-1).name}}
    </a>
    <button aria-haspopup="dialog" @click="show">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>全部生肖
    </button>
    <a :href="href(near(1).path)" :aria-label="'下一幅，'+near(1).name">{{near(1).name}}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
    </a>
  </nav>
  <dialog ref="sheet" aria-labelledby="all-animals" @click.self="sheet.close()">
    <div class="picker">
      <div class="picker-title">
        <h2 id="all-animals">十二生肖</h2>
        <button aria-label="关闭生肖选择" autofocus @click="sheet.close()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg></button>
      </div>
      <div v-if="loaded" class="tiles">
        <a v-for="item in animals" :key="item.id" :href="href(item.path)" :aria-current="item===current?'page':null" @click="choose($event,item)">
          <img :src="art(item,true)" width="72" height="72" alt="">
          <span>{{item.name}}</span>
        </a>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.flip {display:none}
@media screen and (max-width:740px){
  .index {display:none}
  .flip {display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:50px;border-bottom:1px solid var(--line);color:var(--soft);font-size:.94rem}
  .flip a,.flip button {min-height:44px;display:flex;align-items:center;gap:4px}
  .flip a:first-child {padding-right:10px}
  .flip a:last-child {padding-left:10px}
  .flip button {padding:0 8px;color:var(--ink);gap:7px}
  .flip svg {width:1.14em}
}
dialog {position:fixed;inset:auto 0 0;margin:auto;padding:0;border:0;max-height:90dvh;max-width:none;width:min(100%,550px);background:var(--paper);color:var(--ink);border-radius:20px 20px 0 0;overscroll-behavior:contain}
dialog::backdrop {background:rgba(20,30,26,.48)}
.picker {padding:10px 4.6% calc(22px + env(safe-area-inset-bottom))}
.picker-title {display:flex;align-items:center;justify-content:space-between;padding:0 0 10px}
.picker-title h2 {font:2rem var(--brush);letter-spacing:.08em}
.picker-title button {display:grid;place-items:center;width:44px;height:44px;margin-right:-8px}
.tiles {display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(6px,2vw,12px)}
.tiles a {display:flex;flex-direction:column;align-items:center;gap:5px;padding:9px 0;border:1px solid var(--line);border-radius:6px;background:#fffefa;font:1.25rem var(--brush)}
.tiles img {width:min(78%,76px);height:auto;mix-blend-mode:multiply}
.tiles [aria-current] {color:var(--red);border-color:var(--red);background:#f9ece5}
@media(max-height:500px){
  .tiles {grid-template-columns:repeat(6,1fr)}
  .tiles img {width:42px}
  .tiles a {font-size:1rem}
}
</style>
