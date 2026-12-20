<script setup>
import { animals, references, page, toolsPages, directoryPath } from './data.js'
import ZodiacArticle from './ZodiacArticle.vue'
import AnimalNav from './AnimalNav.vue'
import Calendar from './Calendar.vue'
import Quiz from './Quiz.vue'
import Studio from './Studio.vue'
import Settings from './Settings.vue'
import { ref, computed, onMounted } from 'vue'
import { useLibrary } from './library.js'
const props=defineProps({path:String,offline:Boolean})
const {animal:a,about,home,tool}=page(props.path)
const root=import.meta.env.BASE_URL.slice(0,-1)
const href=path=>props.offline?'#'+path:root+directoryPath(path)
const gridLink=a ? (props.offline?'#/?at='+a.id:root+'/#card-'+a.id) : href('/')
const logo=props.offline ? window.localArt.seal : root+'/seal.svg'
const license=props.offline ? 'https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/OFL.txt' : root+'/fonts/OFL.txt'
const studioLink=item=>href('/studio')+'?animal='+item.id
const library=useLibrary(a)
const {saved,seen,toggle,canStore,cleared,clearOrRestore,paused}=library
const historyView=ref(false)
function selectShelf(recent){
  historyView.value=recent
  history.replaceState({...history.state,recent},'')
}
const items=computed(()=>home?animals:(historyView.value?seen.value:saved.value).map(id=>animals.find(x=>x.id===id)))

onMounted(()=>{
  if(props.path==='/collection')historyView.value=history.state?.recent===true
  if(home && props.offline && !history.state?.y){
    const id=new URLSearchParams(location.hash.split('?')[1]).get('at')
    if(id)requestAnimationFrame(()=>document.getElementById('card-'+id)?.scrollIntoView({block:'center'}))
  }
})
function repeatTab(event,current){
  if(!current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
  event.preventDefault()
  goTop()
}
function goTop(){
  document.querySelector('.brand').focus({preventScroll:true})
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function art(item,small=false){
  const src='/art/'+item.id+(small?'-sm':'')+'.webp'
  return props.offline ? window.localArt[src] : root+src
}
const near=step=>animals[(a.index+step+12)%12]
function surprise(){
  const choices=animals.filter(item=>item!==a)
  location.assign(href(choices[Math.floor(Math.random()*choices.length)].path))
}
</script>

<template>
  <a class="skip" href="#main" @click.prevent="$refs.main.focus()">跳到主要内容</a>
  <svg class="defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></symbol>
    <symbol id="external" viewBox="0 0 24 24"><path d="M14 4h6v6m0-6L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/></symbol>
    <symbol id="bookmark" viewBox="0 0 24 24"><path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z"/></symbol>
    <symbol id="picture" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m3 18 5-5 4 4 4-6 5 7"/></symbol>
    <symbol id="cloud" viewBox="0 0 56 20"><path d="M1 13h34c6 0 7-8 1-8-2 0-3 1-4 2C28-1 16 2 16 9h-6m10 0c0-4 7-5 8 0h6m8 1h13m-9 4h-3q-3 0-4 3H21"/></symbol>
    <symbol id="atlas" viewBox="0 0 24 24"><path d="M12 6C9 4 6 3.5 2 4.5v15c4-1 7-.5 10 1.5 3-2 6-2.5 10-1.5v-15C18 3.5 15 4 12 6v15M5 8l4 .7M5 12l4 .7"/></symbol>
    <symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h1m3 0h4m-8 3h4"/></symbol>
    <symbol id="quiz" viewBox="0 0 24 24"><path d="M5 19C3 17 2 15 2 12a10 9 0 1 1 10 9c-1.5 0-2.3-.1-3.4-.5L4 22zM9 9c.8-4 7-3 6 .5-.4 1.7-3 1.9-3 4M12 17h.01"/></symbol>
  </svg>
  <header>
    <div class="bar wrap">
      <a class="brand" :href="href('/')"><img :src="logo" alt="" width="40" height="40">十二辰</a>
      <nav aria-label="主导航">
        <div class="destinations">
          <a :href="gridLink" aria-label="生肖图鉴" :aria-current="home?'page':a?'true':null" @click="repeatTab($event,home)">
            <svg aria-hidden="true"><use href="#atlas"/></svg><span class="wide-name">生肖图鉴</span><span class="short-name">图鉴</span>
          </a>
          <a v-for="t in toolsPages" :key="t.path" :href="href(t.path)" :aria-label="t.name" :aria-current="tool===t?'page':null" @click="repeatTab($event,tool===t)">
            <svg aria-hidden="true"><use :href="'#'+t.icon"/></svg>
            <span class="wide-name">{{ t.name }}</span><span class="short-name">{{ t.short }}</span>
          </a>
        </div>
        <a :href="href('/about')" aria-label="关于本站" :aria-current="about?'page':null">关于<span class="wide-name">本站</span></a>
        <span class="rule"></span>
        <button @click="surprise" aria-label="随机探索一个生肖" title="随机探索一个生肖">
          <svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-14 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path stroke-width="2.7" stroke-linecap="round" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></g></svg>
          <span>随机探索</span>
        </button>
      </nav>
    </div>
  </header>
  <main id="main" ref="main" tabindex="-1">
    <div v-if="tool && path!=='/studio'" class="hero tool-hero"><h1>{{tool.name}}</h1></div>
    <Studio v-if="path==='/studio'" :href="href" :art="art" :offline="offline"/>
    <Settings v-else-if="path==='/settings'" :art="art" :library="library" :href="href" :offline="offline"/>
    <Calendar v-else-if="path==='/calendar'" :href="href" :art="art" :studioLink="studioLink"/>
    <Quiz v-else-if="path==='/quiz'" :href="href" :art="art"/>
    <template v-else-if="home || path==='/collection'">
      <div class="hero" v-if="home">
        <h1>十二生肖图鉴<i class="stamp" aria-hidden="true">水墨</i></h1>
        <p><svg><use href="#cloud"/></svg>循十二地支，品生肖故事<svg><use href="#cloud"/></svg></p>
      </div>
      <div v-else class="wrap shelf">
        <div class="filters" role="group" aria-label="浏览记录">
          <button :aria-pressed="!historyView" @click="selectShelf(false)">已收藏 {{saved.length}}</button>
          <button :aria-pressed="historyView" @click="selectShelf(true)">最近浏览 {{seen.length}}</button>
        </div>
        <div class="shelf-note">
          <p class="hint"><a :href="href('/settings')">{{!canStore?'未开启本地存储':paused?'已暂停记录':'仅保存在此浏览器'}}</a> · 已探索 {{seen.length}} / 12</p>
          <button class="source" v-if="historyView && (seen.length || cleared.length)" @click="clearOrRestore">{{cleared.length?'撤销清空':'清空记录'}}</button>
        </div>
      </div>
      <div class="wrap empty" v-if="!items.length">
        <svg aria-hidden="true"><use href="#bookmark"/></svg>
        <h2>{{historyView?'还没有浏览记录':'还没有收藏的生肖'}}</h2>
        <p class="hint">{{historyView?(paused?'已暂停记录。可在「使用与隐私」中恢复。':'打开一幅图鉴，就能在这里找到它。'):'在生肖详情页点击「收藏」，下次就能从这里接着读。'}}</p>
        <a class="primary" :href="href('/')">去看图鉴 →</a>
      </div>
      <section v-else class="wrap grid" :class="{'shelf-grid':!home}" :aria-label="home?'十二生肖':historyView?'最近浏览':'已收藏'">
        <div class="card" v-for="item in items" :key="item.id" :id="home?'card-'+item.id:null">
          <a class="card-link" :href="href(item.path)">
          <svg v-if="saved.includes(item.id)" class="saved-mark" role="img" aria-label="已收藏"><use href="#bookmark"/></svg>
          <div class="painting">
            <div class="label"><h2>{{ item.name }}</h2><span class="stamp">{{ item.order }}</span><small v-if="!home" class="shelf-title">{{item.title}}</small></div>
            <img :src="art(item,true)" alt="" width="420" height="420" :loading="item.index<4?'eager':'lazy'">
          </div>
          <div class="legend"><span>{{ item.motto }}</span><svg><use href="#arrow"/></svg></div>
          </a>
          <a v-if="!home" class="make-link" :href="studioLink(item)" :aria-label="'制作'+item.name+'画笺'"><svg aria-hidden="true"><use href="#picture"/></svg>制作画笺</a>
        </div>
      </section>
    </template>
    <div v-else-if="a" class="wrap detail">
      <AnimalNav :current="a" :near="near" :href="href" :art="art"/>
      <ZodiacArticle :a="a" :art="art" :href="href" :studioLink="studioLink" :offline="offline"
                     :saved="saved" :canStore="canStore" @toggle="toggle"/>
      <nav class="more" aria-label="继续探索">
        <a :href="href(near(-1).path)" :aria-label="'上一个生肖，'+near(-1).name">
          <svg aria-hidden="true"><use href="#arrow"/></svg><img :src="art(near(-1),true)" loading="lazy" width="72" height="72" alt="">
          <span><small>上一幅</small>{{ near(-1).name }}</span>
        </a>
        <a :href="gridLink">返回图鉴</a>
        <a :href="href(near(1).path)" :aria-label="'下一个生肖，'+near(1).name">
          <span><small>下一幅</small>{{ near(1).name }}</span>
          <img :src="art(near(1),true)" loading="lazy" width="72" height="72" alt=""><svg aria-hidden="true"><use href="#arrow"/></svg>
        </a>
      </nav>
    </div>
    <template v-else-if="about">
      <div class="hero compact"><h1>关于本站</h1></div>
      <article class="reading about">
        <section><h2>为什么叫“十二辰”</h2>
          <p>从子到亥，十二地支标记着一昼夜的十二个时辰。配上鼠、牛、虎、兔等动物，又串起十二年一轮的属相。在《十二辰》里，每幅水墨画都带你读一个与生肖有关的故事。</p>
          <a class="source start" :href="href('/zodiac/dragon')">从辰龙读起 <svg aria-hidden="true"><use href="#arrow"/></svg></a>
        </section>
        <section><h2>资料与编写方式</h2>
          <p>时辰依常用的两小时制列出，子时跨越午夜。文化寓意是对民俗和艺术的解读，不能用来判断个人性格。传说有不同版本，各篇选取一种讲法，以现代汉语重新讲述，并标明故事类型。</p>
          <ul><li v-for="[org,label,url] in references" :key="org"><a class="reference" :href="url" target="_blank" rel="noopener"><span>{{ org }}</span><span>{{ label }}</span><svg aria-hidden="true"><use href="#external"/></svg></a></li></ul>
        </section>
        <section><h2>故事索引</h2><ul class="stories"><li v-for="item in animals" :key="item.id">
          <a :href="href(item.path)"><b>{{ item.name }}</b>{{ item.title }}</a>
          <a class="source" :href="item.url" target="_blank" rel="noopener" :aria-label="item.name+'故事出处，'+item.source" :title="item.source">出处<svg aria-hidden="true"><use href="#external"/></svg></a>
        </li></ul></section>
        <section class="credits"><h2>图像与字体</h2>
          <dl>
            <div><dt>水墨插画</dt><dd>山水、生肖与画笺底图由 OpenAI 图像工具生成。</dd></div>
            <div><dt>生肖画笺</dt><dd>预设寄语由本站撰写。自填的题词与落款仅用于本地排版，不上传或保存至网站。</dd></div>
            <div><dt>标题书法</dt><dd>马善政（Ma Shan Zheng）<a class="source" :href="license" target="_blank" rel="noopener">查看字体许可<svg aria-hidden="true"><use href="#external"/></svg></a></dd></div>
            <div><dt>引用资料</dt><dd>外部资料的版权归原权利人所有。</dd></div>
          </dl>
        </section>
      </article>
    </template>
    <section v-else class="not-found">
      <div class="hero compact"><h1>此页未收录</h1></div>
      <div class="wrap empty">
        <p>这个地址可能已更改。回到图鉴，从十二幅水墨中再选一幅吧。</p>
        <a class="primary" :href="href('/')">返回生肖图鉴</a>
        <a class="secondary" :href="href('/about')">查看故事索引</a>
      </div>
    </section>
  </main>
  <footer class="wrap">
    <a :href="href('/')">十二辰</a><span>十二生肖文化图鉴</span>
    <a :href="href('/settings')">使用与隐私</a>
    <a :href="href('/about')">关于与资料来源</a>
    <button type="button" @click="goTop" title="返回顶部" aria-label="返回顶部"><svg aria-hidden="true"><use href="#arrow"/></svg></button>
  </footer>
</template>

