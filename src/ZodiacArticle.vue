<script setup>
import {ref,onMounted} from 'vue'
import ArtViewer from './ArtViewer.vue'
import StoryActions from './StoryActions.vue'
import {keys} from './library.js'
const props=defineProps({a:Object,art:Function,book:Boolean,href:Function,studioLink:Function,offline:Boolean,saved:Array,canStore:Boolean})
const emit=defineEmits(['toggle'])
const story=ref(null)
const size=ref(0)
onMounted(()=>{
  if(props.book)return
  try{
    const saved=Number(localStorage.getItem(keys.size))
    if([-1,0,1,2].includes(saved)) size.value=saved
  }catch{ /* Storage is optional for local previews. */ }
})
function resizeText(delta){
  size.value=Math.max(-1,Math.min(2,size.value+delta))
  try{ localStorage.setItem(keys.size, String(size.value)) }catch{}
}
function readStory(){
  story.value.focus({preventScroll:true})
  story.value.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}

</script>
<template>
  <article>
    <div class="profile">
      <figure class="portrait">
        <div v-if="book" class="expand"><img :src="art(a)" :alt="a.art" width="620" height="620"></div>
        <ArtViewer v-else :src="art(a)" :title="a.name" :alt="a.art">
          <img :src="art(a)" :alt="a.art" width="620" height="620" fetchpriority="high">
        </ArtViewer>
        <figcaption>{{ a.caption }}</figcaption>
      </figure>
      <div class="facts">
        <h1>{{ a.name }}<i class="stamp">{{ a.order }}</i></h1>
        <strong>{{ a.motto }}</strong>
        <p>{{ a.intro }}</p>
        <dl class="attributes">
          <div><dt>生肖排序</dt><dd>第{{ a.index+1 }}位</dd></div>
          <div><dt>对应地支</dt><dd>{{ a.name[0] }}</dd></div>
          <div class="hours"><dt>传统时辰</dt><dd>{{ a.name[0] }}时 <span>{{ a.time }}</span></dd></div>
        </dl>
        <div v-if="!book" class="detail-actions">
          <button class="visit read" @click="readStory">读故事 <svg aria-hidden="true"><use href="#arrow"/></svg></button>
          <a class="make-link" :href="studioLink(a)"><svg aria-hidden="true"><use href="#picture"/></svg>制作画笺</a>
          <button class="save" :aria-pressed="saved.includes(a.id)" @click="emit('toggle',a.id)">
            <svg aria-hidden="true"><use href="#bookmark"/></svg>{{saved.includes(a.id)?'已收藏':'收藏'}}
          </button>
        </div>
        <p v-if="!book && !canStore" class="hint">浏览器未开放存储，收藏仅在当前页面有效。</p>
      </div>
    </div>
    <div class="reading" :style="{'--step':size}">
      <section class="story" ref="story" tabindex="-1">
        <div class="story-bar">
          <span class="rubric">{{ a.kind }}</span>
          <div v-if="!book" role="group" aria-label="正文字号" class="font-control">
            <button type="button" @click="resizeText(-1)" aria-label="缩小正文" :disabled="size===-1">A−</button>
            <button type="button" @click="resizeText(1)" aria-label="放大正文" :disabled="size===2">A+</button>
          </div>
        </div>
        <h2>{{ a.title }}</h2>
        <p v-for="line in a.story" :key="line">{{ line }}</p>
        <div class="citation"><span>故事出处</span><a class="source" :href="a.url" target="_blank" rel="noopener">{{ a.source }}<svg aria-hidden="true"><use href="#external"/></svg></a></div>
      </section>
      <section><h2>文化寓意</h2><p>{{ a.meaning }}</p></section>
      <aside><span>延伸阅读</span><h2>{{ a.extra }}</h2><p>{{ a.note }}</p></aside>
      <StoryActions v-if="!book" :item="a" :offline="offline" :path="href(a.path)"/>
    </div>
  </article>
</template>
