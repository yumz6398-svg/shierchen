<script setup>
import {onMounted,ref} from 'vue'
const props=defineProps({item:Object,offline:Boolean,path:String})
const canShare=ref(false)
const message=ref('')
const manual=ref('')
let url=''
const text=props.item.name+' · '+props.item.title+'｜十二辰\n'+props.item.intro
onMounted(()=>{
  if(!props.offline) url=new URL(props.path,location.origin).href
  canShare.value=typeof navigator.share==='function'
})
async function copy(){
  const value=url||text
  manual.value=''
  try{
    await navigator.clipboard.writeText(value)
    message.value=url?'图鉴链接已复制。':'已复制故事标题和简介。'
  }catch{
    manual.value=value
    message.value='请选中下面的内容，手动复制。'
  }
}
async function share(){
  message.value=manual.value=''
  try{
    await navigator.share({title:document.title,text,...(url?{url}:{})})
  }catch(e){
    if(e.name!=='AbortError'){
      message.value='暂时无法分享，请手动复制。'
      manual.value=url||text
    }
  }
}
function printPage(){window.print()}
</script>
<template>
  <div class="story-actions">
    <div role="group" aria-label="分享与打印">
      <button v-if="canShare" @click="share">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 10.5 15 6.5M8 13.5l7 4"/></svg>分享
      </button>
      <button @click="copy">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/></svg>{{offline?'复制简介':'复制链接'}}
      </button>
      <button @click="printPage">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3m-12-4h12v8H6zM17 10.5h1"/></svg>打印图鉴
      </button>
    </div>
    <div role="status">{{message}}</div>
    <textarea v-if="manual" readonly :value="manual" aria-label="手动复制内容" @focus="$event.target.select()"></textarea>
  </div>
</template>
<style scoped>
.story-actions {margin-top:1.5rem}
[role=group],button {display:flex;align-items:center;justify-content:center;gap:.4em}
[role=group] {gap:clamp(10px,4vw,34px);flex-wrap:wrap;color:var(--soft)}
button {min-height:44px;font-size:clamp(.85rem,3.4vw,1rem)}
svg {width:1.16em}
[role=status] {text-align:center;color:var(--red);font-size:.9rem}
textarea {width:100%;margin-top:.6em;font:inherit;color:inherit;background:white;border:1px solid var(--line);padding:.65em;min-height:5rem}
</style>
