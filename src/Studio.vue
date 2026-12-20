<script setup>
import {computed, ref, watch, onMounted, onBeforeUnmount} from 'vue'
import {animals} from './data.js'
import {wishes, common, compose, decodeArt} from './poster.js'

const props = defineProps({href:Function,art:Function,offline:Boolean})
const papers = [{id:'plum',name:'梅雪'}, {id:'bamboo',name:'青竹'}]
const animal = ref(animals.find(a=>a.id==='rabbit'))
const paper = ref(papers[0])
const tall = ref(false)
const preset = ref(0)
const custom = ref(null)
const signed = ref('')
const wish = computed({
  get:()=>custom.value ?? [wishes[animal.value.id], ...common][preset.value],
  set:text=>{custom.value=text}
})
function changeWish(){
  preset.value = custom.value === null ? (preset.value+1)%(common.length+1) : 0
  custom.value = null
}
const viewer = ref(null)
const url = ref('')
const busy = ref(true)
const error = ref(false)
const filename = computed(()=>[animal.value.name,paper.value.name,tall.value?'壁纸':'画笺'].join('-')+'.png')
const images = new Map()
function load(item){
  if(!images.has(item.id)){
    images.set(item.id,decodeArt(props.art(item)).catch(e=>{images.delete(item.id);throw e}))
  }
  return images.get(item.id)
}
let version = 0
let timer
function render(){
  clearTimeout(timer)
  const key = ++version
  busy.value = true
  error.value = false
  timer = setTimeout(async()=>{
    try{
      const [bg, ink] = await Promise.all([load(paper.value),load(animal.value),document.fonts.load('150px Brush')])
      if(key!==version) return
      const blob = await compose({paper:bg,animal:ink,name:animal.value.name,tall:tall.value,
        wish:wish.value.trim(),signed:signed.value.trim(),preset:custom.value===null})
      if(key!==version) return
      const old = url.value
      url.value = URL.createObjectURL(blob)
      if(old) URL.revokeObjectURL(old)
    }catch{
      if(key===version) error.value = true
    }finally{
      if(key===version) busy.value = false
    }
  },75)
}
onMounted(()=>{
  const query = props.offline ? location.hash.split('?')[1] : location.search
  const id = new URLSearchParams(query).get('animal')
  animal.value = animals.find(a=>a.id===id) || animal.value
  watch([animal,paper,tall,custom,preset,signed],render,{immediate:true})
})
onBeforeUnmount(()=>{
  version++
  clearTimeout(timer)
  if(url.value) URL.revokeObjectURL(url.value)
})
</script>

<template>
  <section class="studio wrap">
    <div class="studio-head">
      <h1>生肖画笺</h1>
      <p class="hint">选一幅水墨，写几句祝愿。</p>
    </div>
    <div class="easel" :aria-busy="busy">
      <button v-if="error" class="secondary" @click="render">生成失败，点击重试</button>
      <template v-else>
        <button class="sheet" :class="{tall}" :disabled="busy" aria-label="放大预览" @click="viewer.showModal()">
          <img v-if="url" :src="url" :alt="animal.name+' · '+paper.name+' · '+wish+' '+signed">
          <span v-else class="hint">正在铺纸…</span>
        </button>
        <button class="zoom" :disabled="busy" @click="viewer.showModal()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>查看大图
        </button>
      </template>
    </div>
    <div class="editor">
      <div class="line"><strong>生肖</strong><a :href="href(animal.path)">看{{ animal.name }}图鉴 →</a></div>
      <div class="choices subjects" role="group" aria-label="选择生肖">
        <button v-for="a in animals" :key="a.id" :aria-pressed="a.id===animal.id" @click="animal=a">{{a.name}}</button>
      </div>
      <div class="pair">
        <div>
          <strong>笺纸</strong>
          <div class="choices" role="group" aria-label="选择笺纸">
            <button v-for="p in papers" :key="p.id" :aria-pressed="p.id===paper.id" @click="paper=p"><i :class="p.id"></i>{{p.name}}</button>
          </div>
        </div>
        <div>
          <strong>尺寸</strong>
          <div class="choices" role="group" aria-label="选择尺寸">
            <button :aria-pressed="!tall" @click="tall=false">画笺 <small>2:3</small></button>
            <button :aria-pressed="tall" @click="tall=true">壁纸 <small>9:16</small></button>
          </div>
        </div>
      </div>
      <div class="line"><label for="wish">题词</label><button @click="changeWish">换一句</button></div>
      <div class="field">
        <input id="wish" maxlength="16" v-model="wish" placeholder="写下祝福，也可留白" autocomplete="off" enterkeyhint="next" @keydown.enter="!$event.isComposing && $refs.signature.focus()">
        <span>{{wish.length}} / 16</span>
      </div>
      <label for="signature">落款</label>
      <div class="field">
        <input id="signature" ref="signature" maxlength="8" v-model="signed" placeholder="选填，写上你的名字" autocomplete="off" enterkeyhint="done" @keydown.enter="!$event.isComposing && $event.target.blur()">
        <span>{{signed.length}} / 8</span>
      </div>
      <div class="output">
        <button class="secondary" :disabled="busy || error" @click="viewer.showModal()"><img v-if="url" :src="url" alt="">预览</button>
        <a v-if="url && !busy && !error" class="primary export" :download="filename" :href="url">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>保存图片
        </a>
        <button v-else class="primary" :disabled="!error" @click="render">{{error?'重新生成':'正在生成…'}}</button>
      </div>
      <p class="hint">PNG · 1080 × {{tall?1920:1620}}　仅在本机生成</p>
    </div>
    <dialog ref="viewer" aria-label="画笺大图" @click.self="viewer.close()">
      <img v-if="url" :src="url" :alt="animal.name+'画笺'">
      <div>可长按图片保存<button @click="viewer.close()">关闭</button></div>
    </dialog>
  </section>
</template>

<style scoped>
.studio {display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto;align-content:center;max-width:1100px;column-gap:clamp(32px,5vw,78px);margin-top:clamp(26px,4vw,58px)}
.studio-head,.editor {grid-column:2;min-width:0}
.studio-head {align-self:end;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:16px}
.studio-head h1 {font-size:clamp(2.4rem,4.1vw,3.6rem);letter-spacing:.07em}
.studio-head p {margin-top:6px;font-family:var(--serif);font-size:1.05rem}
.easel {grid-column:1;grid-row:1/3;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:30px 5% 12px;background:linear-gradient(140deg,#e3e7e0ab,#d0d9d484);border:1px solid #d4d9d1;border-radius:5px}
.sheet {width:min(100%,clamp(280px,48svh,414px));aspect-ratio:2/3;box-shadow:1px 8px 24px #28322725,0 1px 4px #28322720;background:#fffaf2;cursor:zoom-in}
.sheet.tall {width:min(100%,clamp(236px,40.5svh,349px));aspect-ratio:9/16}
.sheet img {display:block;width:100%;height:100%;object-fit:contain}
.zoom {font-size:.86rem;color:#4c5950;display:flex;align-items:center;gap:.4em;min-height:36px}
.zoom svg {width:1.1em}
.editor {align-self:start}
.line,.pair,.field {display:flex;align-items:center;justify-content:space-between}
.line a,.line button {color:var(--red);font-size:.91rem;min-height:34px;display:flex;align-items:center}
.line a:hover,.line button:hover {text-decoration:underline}
.editor strong,.editor label {font:600 1.07rem/1.9 var(--serif);letter-spacing:.06em}
.pair {gap:5%}
.pair>div {flex:1;min-width:0}
.choices {display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:6px 0 14px}
.subjects {grid-template-columns:repeat(6,1fr)}
.choices button,.field {border:1px solid #cbd0c8;border-radius:4px;background:#ffffff78}
.choices button {min-height:42px;display:flex;align-items:center;justify-content:center;gap:.35em;font-size:.94rem}
.subjects button {font:1.3rem var(--brush)}
.choices button[aria-pressed=true] {color:var(--red);border-color:currentColor;background:#f9ede5}
.choices button:hover {border-color:currentColor}
.choices i {width:.83em;height:.83em;background:#af4a39;border-radius:50%}
.choices .bamboo {background:#52766c}
.field {margin:5px 0 12px;padding:0 12px;gap:6px}
.field input {border:0;flex:1;min-width:0;background:transparent;font:inherit;color:inherit;padding:0;height:44px;outline:none}
.field:focus-within {border-color:var(--red);box-shadow:0 0 0 1px var(--red)}
.field span {font-size:.82rem;color:var(--soft)}
.output {display:flex;gap:10px;margin-top:24px}
.output .secondary {display:none}
.primary {flex:1;gap:.55em;font-size:1.04rem;min-height:50px}
.primary:disabled {opacity:.7}
.editor .hint {text-align:center;margin-top:8px;font-size:.84rem}
dialog {padding:0;border:none;background:var(--paper);color:var(--ink);max-width:94vw;max-height:96svh}
dialog::backdrop {background:#151c19b8}
dialog img {display:block;max-height:calc(95svh - 52px);max-width:94vw}
dialog div {display:flex;align-items:center;justify-content:space-between;padding:0 1em;color:var(--soft);font-size:.9rem}
dialog button {min-height:48px;color:var(--red);padding:0 .6em}
@media(max-width:1000px){
  .studio {grid-template-columns:43% 1fr}
  .pair {gap:12px}
  .choices small {display:none}
}
@media(max-width:760px) {
  .studio {display:block;max-width:490px;margin-top:20px}
  .studio-head {text-align:center;border:0;padding:0}
  .studio-head h1 {font-size:2.25rem}
  .studio-head p {display:none}
  .easel {padding:16px 0;margin-bottom:10px;min-height:270px}
  .sheet,.sheet.tall {width:auto;height:clamp(236px,33svh,350px)}
  .output .secondary {display:inline-flex;gap:10px;padding:5px 16px}
  .output .secondary img {width:25px;height:38px;object-fit:contain}
  .zoom {position:absolute;bottom:4px;right:8px;min-height:44px;font-size:.86rem}
  .line button,.line a {min-height:44px}
  .field {scroll-margin-block:18svh}
  .field input {font-size:1rem;height:46px}
  .subjects {gap:5px}
  .subjects button {font-size:clamp(1rem,4.8vw,1.28rem)}
  .choices button {min-height:44px}
  .choices button:not([aria-pressed=true]):hover {border-color:#cbd0c8;color:inherit}
  .choices button[aria-pressed=true] {box-shadow:inset 0 0 0 .5px currentColor}
}
@media(max-width:480px){
  .zoom {writing-mode:vertical-rl;gap:.4em;right:2px;bottom:14px;width:44px;min-height:112px}
}
@media(max-width:345px){
  .subjects {grid-template-columns:repeat(4,1fr)}
  .pair {gap:8px}
  .choices i {display:none}
  .sheet,.sheet.tall {max-height:265px}
}
</style>
