<script setup>
import {onMounted,onUnmounted,ref,computed} from 'vue'
import {animals} from './data.js'
import {lookup,monthLength,hourAnimal} from './calendar.js'

defineProps({href:Function,art:Function,studioLink:Function})
const when=ref(null)
const y=ref(2024),m=ref(2),d=ref(10)
const days=computed(()=>monthLength(y.value,m.value))
const yearInfo=computed(()=>lookup(y.value,m.value,d.value))
const current=computed(()=>when.value && hourAnimal(when.value.getHours()))
const clock=computed(()=>when.value?.toTimeString().slice(0,5))
function chooseToday() {
  const now=new Date()
  y.value=Math.min(2100,Math.max(1901,now.getFullYear()))
  m.value=now.getMonth()+1
  d.value=Math.min(now.getDate(),days.value)
}
function change(part,event) {
  if(part==='year') y.value=Number(event.target.value)
  else m.value=Number(event.target.value)
  d.value=Math.min(d.value,days.value)
}
let timer
onMounted(()=>{
  chooseToday()
  function tick(){
    when.value=new Date()
    timer=setTimeout(tick,60000-when.value.getTime()%60000)
  }
  tick()
})
onUnmounted(()=>clearTimeout(timer))
</script>
<template>
  <div class="wrap tool-body calendar">
    <section class="lookup">
      <div class="choose">
        <div class="field-head">
          <h2>选择公历日期</h2>
          <button class="source" @click="chooseToday">回到今天</button>
        </div>
        <div class="selectors">
          <select aria-label="公历年" :value="y" @change="change('year',$event)">
            <option v-for="n in 200" :key="n" :value="1900+n">{{1900+n}} 年</option>
          </select>
          <select aria-label="月" :value="m" @change="change('month',$event)">
            <option v-for="n in 12" :key="n" :value="n">{{n}} 月</option>
          </select>
          <select aria-label="日" v-model.number="d">
            <option v-for="n in days" :key="n" :value="n">{{n}} 日</option>
          </select>
        </div>
        <p class="hint">按农历正月初一换年。可查 1901 至 2100 年，日期仅在本机计算。</p>
      </div>
      <div v-if="when && yearInfo" class="answer" aria-live="polite" aria-atomic="true">
        <img :src="art(yearInfo.item,true)" alt="" width="180" height="180">
        <div class="result-copy">
          <span class="rubric">农历{{yearInfo.label}}</span>
          <h2>属{{yearInfo.item.name[1]}}</h2>
          <p>{{y}} 年春节是 {{yearInfo.festival}}，这一天{{yearInfo.year===y?'起属'+yearInfo.item.name[1]:'之前仍属'+yearInfo.item.name[1]}}。</p>
        </div>
        <div class="result-links">
          <a class="source" :href="href(yearInfo.item.path)">看{{yearInfo.item.name}}图鉴 →</a>
          <a class="source" :href="studioLink(yearInfo.item)">制作画笺 →</a>
        </div>
      </div>
    </section>
    <section class="hours-list">
      <div class="field-head">
        <h2>十二时辰</h2>
        <span v-if="current">本地 {{clock}} · {{current.name[0]}}时</span>
      </div>
      <div class="periods">
        <a v-for="item in animals" :key="item.id" :href="href(item.path)" :aria-current="current===item?'time':null">
          <img :src="art(item,true)" width="75" height="75" alt="">
          <span>{{item.name[0]}}时 · {{item.name[1]}}</span>
          <small>{{item.time}}</small>
        </a>
      </div>
      <p class="hint">历法依据　香港天文台
        <a class="source" href="https://www.hko.gov.hk/tc/gts/time/conversion.htm" target="_blank" rel="noopener">公历与农历对照表 ↗</a>　
        <a class="source" href="https://www.hko.gov.hk/sc/forecaster_blog/fb_20180215.htm" target="_blank" rel="noopener">农历年的干支交替 ↗</a>
      </p>
    </section>
  </div>
</template>
<style scoped>
.lookup {display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5%;padding-bottom:2.25rem;border-bottom:1px solid var(--line)}
.field-head {display:flex;justify-content:space-between;align-items:center;gap:5px}
.field-head span,.field-head button {color:var(--red);font-size:.94rem;line-height:44px}
.selectors {display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:.65em;margin:1.15em 0}
select {min-width:0;cursor:pointer;appearance:none;color:var(--ink);font:inherit;padding:.85em 1.65em .85em .85em;border:1px solid #bbbfb7;border-radius:4px;background:#fffefa url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='m4 8 6 6 6-6' stroke='%23666' stroke-width='1.6' fill='none'/%3E%3C/svg%3E") no-repeat right .65em center/1em}
.answer {display:grid;grid-template-columns:45% 1fr;column-gap:5%;align-items:center}
.answer img {grid-row:span 2}
.result-copy {align-self:end}
.answer img,.periods img {width:100%;height:auto;mix-blend-mode:multiply}
.answer h2 {font:clamp(2.5rem,4vw,3.75rem)/1.25 var(--brush);margin:.12em 0}
.answer p {color:var(--soft);font-size:.96rem;line-height:1.8;text-wrap:pretty}
.answer a {display:inline-flex;align-items:center;min-height:44px;white-space:nowrap}
.result-links {display:flex;column-gap:1.3em;flex-wrap:wrap;font-size:.93rem;align-self:start}
.hours-list {margin-top:2em}
.periods {display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin:1.25rem 0 2rem}
.periods a {display:grid;justify-items:center;gap:.5em;align-items:center;background:#fffefaab;border:1px solid var(--line);padding:1em .25em;border-radius:5px}
.periods a:hover,.periods a[aria-current] {color:var(--red);border-color:var(--red)}
.periods a[aria-current] {background:#f8ece6}
.periods img {width:56%;max-width:88px}
.periods span {font:600 1.12rem var(--serif)}
.hours-list .source {display:inline-block}
.periods small {font-variant-numeric:tabular-nums;color:var(--soft);font-size:.87em}
@media(max-width:900px){
  .lookup {grid-template-columns:1fr;gap:1.6em;padding-bottom:1.4em}
  .answer {max-width:440px;margin:auto}
  .periods {grid-template-columns:repeat(4,1fr)}
}
@media(max-width:560px){
  .periods {grid-template-columns:repeat(3,1fr);gap:8px}
  .periods span {font-size:1rem}
  .periods small {font-size:clamp(.69rem,3.2vw,.84rem)}
  .field-head span,.field-head button {font-size:.84rem}
  .selectors {gap:6px;margin:.7em 0}
  select {font-size:1rem;padding:.78em 1.25em .78em .5em;background-position:right .3em center;background-size:.95em}
  .answer {grid-template-columns:38% 1fr;width:100%;row-gap:1.1rem}
  .answer img {grid-row:auto}
  .answer p {font-size:.94rem;line-height:1.65}
  .answer .rubric:after {display:none}
  .result-copy {align-self:center}
  .result-links {grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .result-links a {justify-content:center;border-radius:5px;border:1px solid #cfa8a0;color:var(--red)}
  .result-links a:first-child {color:white;background:var(--red);border-color:var(--red)}
  .periods a {gap:.35rem;padding:.8em 0}
  .periods small {white-space:nowrap;font-size:clamp(.72rem,3.2vw,.86rem)}
  .hours-list {margin-top:1.3em}
}
</style>
