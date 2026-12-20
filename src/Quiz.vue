<script setup>
import {ref,shallowRef,computed,nextTick,onMounted} from 'vue'
import {round} from './questions.js'
defineProps({href:Function,art:Function})
const deck=shallowRef([])
const choices=ref([])
const index=ref(0)
const best=ref(null)
const practice=ref(false)
const root=ref(null)
const feedback=ref(null)
const current=computed(()=>deck.value[index.value])
const chosen=computed(()=>choices.value[index.value])
const errors=computed(()=>deck.value.filter((q,i)=>choices.value[i] && choices.value[i]!==q.item.id))
const score=computed(()=>choices.value.length-errors.value.length)
onMounted(()=>{
  try{
    const saved=localStorage.getItem('shierchen.quizBest')
    if(saved!==null && /^[0-5]$/.test(saved)) best.value=Number(saved)
  }catch{}
  start(null,false)
})
async function focusQuestion(){
  await nextTick()
  root.value.focus({preventScroll:true})
  if(root.value.getBoundingClientRect().top<0) root.value.scrollIntoView({block:'start'})
}
function start(retry,focus=true){
  practice.value=!!retry
  deck.value=round(retry??undefined)
  choices.value=[]
  index.value=0
  if(focus) focusQuestion()
}
function pick(item){
  if(chosen.value)return
  choices.value.push(item.id)
  if(choices.value.length===deck.value.length && !practice.value){
    best.value=Math.max(best.value??0,score.value)
    try{localStorage.setItem('shierchen.quizBest',String(best.value))}catch{}
  }
  nextTick(()=>{
    feedback.value?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  })
}
function advance(){
  if(!chosen.value)return
  index.value++
  focusQuestion()
}
</script>
<template>
  <section class="wrap tool-body quiz" tabindex="-1" ref="root">
    <template v-if="current">
      <div class="meta">
        <span class="rubric">{{ practice?'错题重练':current.kind }} · 第 {{index+1}} / {{deck.length}} 题</span>
        <span>{{best===null?'每轮五题':('最佳成绩 '+best+' / 5')}}</span>
      </div>
      <div class="tracks" aria-hidden="true"><i v-for="(q,i) in deck" :key="i" :class="choices[i] ? choices[i]===q.item.id?'right':'miss' : i===index?'active':''"></i></div>
      <h2 aria-live="polite">{{current.prompt}}</h2>
      <div class="options" :key="index">
        <button v-for="item in current.options" :key="item.id" :aria-disabled="!!chosen" @click="pick(item)"
          :class="{correct:chosen && item.id===current.item.id,wrong:chosen===item.id && chosen!==current.item.id}">
          <img :src="art(item,true)" width="136" height="136" alt="">
          <span>{{item.name}}</span>
          <b v-if="chosen&&item.id===current.item.id" aria-label="正确答案">✓</b>
          <b v-else-if="chosen===item.id" aria-label="回答错误">×</b>
        </button>
      </div>
      <div aria-live="polite">
        <div v-if="chosen" class="explain" ref="feedback">
          <div><b>{{chosen===current.item.id?'答对了':'答案是'+current.item.name}}</b><p>{{current.why}}</p></div>
          <button class="primary" @click="advance">{{index+1===deck.length?'查看成绩':'下一题'}} →</button>
        </div>
        <p v-else class="hint">选择一幅生肖图，看看答案和来历。</p>
      </div>
    </template>
    <div class="result" v-else-if="deck.length">
      <span class="rubric">{{practice?'重练完成':'本轮成绩'}}</span>
      <h2>{{errors.length?'答对了 '+score+' / '+deck.length+' 题':'全部答对！'}}</h2>
      <div class="actions">
        <button class="primary" @click="start()">再来五题</button>
        <button class="secondary" v-if="errors.length" @click="start(errors)">重练错题</button>
      </div>
      <a v-for="(q,i) in deck" :key="i" :href="href(q.item.path)">
        <img :src="art(q.item,true)" alt="" width="66" height="66">
        <div><b>{{q.item.name}} · {{q.item.title}}</b><p>{{q.prompt}}</p></div>
        <span :class="{missed:choices[i]!==q.item.id}">{{choices[i]===q.item.id?'答对':'答错'}} →</span>
      </a>
    </div>
  </section>
</template>
<style scoped>
.quiz {max-width:850px;outline:none;scroll-margin-top:20px}
.meta,.explain,.result a,.actions {display:flex;align-items:center;justify-content:space-between;gap:1em}
.meta {font-size:.92rem;color:var(--soft)}
.tracks {display:flex;gap:.5em;margin-top:1em}
.tracks i {height:3px;flex:1;background:var(--line)}
.tracks .active {background:#868e88}
.tracks .right {background:#397054}
.tracks .miss {background:var(--red)}
.quiz h2 {margin:1.2em auto;text-align:center;text-wrap:balance}
.options {display:grid;grid-template-columns:repeat(4,1fr);gap:1em}
.options button {position:relative;display:grid;justify-items:center;gap:.7rem;padding:1.25em 0 1em;border:1px solid var(--line);border-radius:5px;background:#fffefa;transition:transform .25s,border-color .2s}
.options button[aria-disabled=true] {cursor:default}
@media(hover:hover){.options button[aria-disabled=false]:hover {transform:translateY(-4px);border-color:var(--red)}}
.options img {width:76%;height:auto;mix-blend-mode:multiply}
.options span {font:clamp(1.5rem,3vw,2rem) var(--brush)}
.options .correct,.options .wrong {color:#28593d;background:#e8f1e8;border-color:currentColor}
.options .wrong {color:var(--red);background:#f9e9e5}
.options b {position:absolute;right:3%;top:1%;font-size:1.4rem}
.hint {text-align:center;margin-top:2em}
.explain {margin-top:1.75em;line-height:1.7;scroll-margin-bottom:1.2em}
.explain p,.result p {margin:.25em 0 0;color:var(--soft);line-height:1.7}
.result {text-align:center}
.result h2 {margin:.6em auto}
.actions {justify-content:center;margin:1.75em 0}
.result a {text-align:left;border-top:1px solid var(--line);padding:1em 0}
.result a div {flex:1}
.result a span {color:#346145;font-size:.92rem}
.result img {mix-blend-mode:multiply}
.result .missed {color:var(--red)}
@media(max-width:620px){
  .options {grid-template-columns:1fr 1fr;gap:.65em}
  .options img {max-width:clamp(72px,12svh,104px)}
  .options button {padding:.65em 0;gap:.3em}
  .quiz h2 {font-size:1.25rem;margin:1em auto}
  .explain {align-items:stretch;flex-direction:column;margin-top:1.15em;scroll-margin-bottom:8px}
  .meta .rubric:after {display:none}
  .actions {gap:.55em}
  .actions button {padding-inline:1em}
  .result a span {white-space:nowrap}
  .result img {width:46px;height:auto}
  .result p,.meta,.rubric {font-size:.84rem}
  .result a {gap:.55em}
}
</style>
