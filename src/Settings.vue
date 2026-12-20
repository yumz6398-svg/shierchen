<script setup>
import {ref,nextTick,onBeforeUnmount} from 'vue'
import {animals} from './data.js'
import ZodiacArticle from './ZodiacArticle.vue'
const props=defineProps({library:Object,href:Function,offline:Boolean,art:Function})
const {saved,seen,paused,canStore,pauseHistory,clearData}=props.library
const confirm=ref(null)
const status=ref('')
const dev=import.meta.env.DEV
const download=import.meta.env.BASE_URL+'downloads/shierchen.html'
const book=ref(null)
const printing=ref(false)
const printError=ref('')
let originalTitle
function cancelPrint(){
  if(originalTitle){
    document.title=originalTitle
    originalTitle=undefined
  }
  printing.value=false
  window.removeEventListener('afterprint',cancelPrint)
}
onBeforeUnmount(cancelPrint)
async function printBook(){
  printing.value=true
  printError.value=''
  await nextTick()
  try{
    const images=Array.from(book.value.querySelectorAll('img'))
    await Promise.all([document.fonts.ready,...images.map(i=>i.decode())])
    if(!book.value)return
    originalTitle=document.title
    document.title='十二辰 · 十二生肖水墨图鉴'
    window.addEventListener('afterprint',cancelPrint,{once:true})
    window.print()
  }catch{
    cancelPrint()
    printError.value='图鉴未能完整加载，请稍后重试。'
  }
}
function toggle(){
  status.value=pauseHistory(!paused.value)
    ? (paused.value?'已暂停记录，原有记录仍保留。':'已恢复记录。')
    : '浏览器未允许保存设置。'
}
function clear(){
  status.value=clearData()?'已清除本机的收藏、最近浏览、小测成绩与字号设置。':'未能完全清除，请在浏览器中检查站点存储。'
  confirm.value.close()
}
</script>

<template>
  <div class="hero tool-hero"><h1>使用与隐私</h1></div>
  <article class="reading preferences">
    <section>
      <h2>离线阅读与打印</h2>
      <p v-if="offline">你正在使用离线版。保留这份 HTML 文件，就能在没有网络时阅读图鉴、查生肖、答题和制作画笺。打开外部资料仍需联网。</p>
      <template v-else>
        <p>把十二幅水墨和故事存进一个文件。下载后用浏览器打开，即使没有网络，也能查生肖、答题和制作画笺。外部资料需要联网。</p>
        <p class="hint">{{dev?'构建后可下载离线版。':'HTML 文件约 3 MB。离线版不含你的记录，更新内容时需重新下载。'}}</p>
      </template>
      <div class="downloads">
        <a v-if="!dev && !offline" class="secondary download" download="十二辰-离线图鉴.html" :href="download">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>下载离线图鉴
        </a>
        <button class="secondary" :disabled="printing" @click="printBook">{{printing?'准备打印中…':'打印全册'}}</button>
      </div>
      <p class="hint" role="status">{{printError || '每个生肖一页。建议选择 A4 纸，关闭页眉和页脚，也可在打印窗口另存为 PDF。'}}</p>
    </section>
    <section>
      <h2>本机记录</h2>
      <p>收藏、最近浏览、小测最佳成绩与正文字号保存在当前浏览器中。更换浏览器或设备后不会同步。</p>
      <p class="hint" v-if="!canStore">浏览器未开放本地存储，无法保存设置。</p>
      <div class="row">
        <div><strong>记录最近浏览</strong><small>{{paused?'已暂停，保留原有记录':'每个生肖只保留最近一次访问'}}</small></div>
        <button class="switch" role="switch" aria-label="记录最近浏览" :aria-checked="!paused" :disabled="!canStore" @click="toggle"><i></i></button>
      </div>
      <div class="row">
        <div><strong>清除本机数据</strong><small>已收藏 {{saved.length}} 幅 · 最近浏览 {{seen.length}} 幅</small></div>
        <button class="source" :disabled="!canStore" @click="confirm.showModal()">清除数据</button>
      </div>
      <div role="status">{{status}}</div>
      <dialog ref="confirm" aria-labelledby="confirm-title" aria-describedby="confirm-info">
        <h2 id="confirm-title">清除本机数据？</h2>
        <p id="confirm-info">将删除当前浏览器内的十二辰收藏、最近浏览、小测成绩与字号设置。此操作无法撤销，记录开关和已下载的文件不受影响。</p>
        <div class="confirm-row">
          <button class="secondary" autofocus @click="confirm.close()">取消</button>
          <button class="primary" @click="clear">确认清除</button>
        </div>
      </dialog>
    </section>
    <section>
      <h2>哪些信息会离开设备？</h2>
      <p>公历日期在本机换算。画笺的题词和落款仅用于本地生成图片。本站不上传这些内容，也没有接入第三方统计工具。</p>
      <p>在线浏览时，托管服务可能记录访问路径、时间与 IP 地址。打开资料链接后，外部网站将按自身规则处理访问数据。</p>
      <a class="source start" :href="href('/about')">查看资料来源与图像说明 →</a>
    </section>
  </article>
  <div v-if="printing" ref="book" class="detail print-book">
    <ZodiacArticle v-for="a in animals" :key="a.id" :a="a" :art="art" book/>
  </div>
</template>

<style scoped>
.preferences {width:min(89%,46rem)}
.downloads {display:flex;align-items:center;gap:.8em;margin-top:1.2em;flex-wrap:wrap}
.downloads>* {gap:.5em;padding:.6em 1em}
@media(max-width:380px){.downloads>* {padding-inline:.72em;font-size:.9rem}}
.preferences .hint,.row small {font-size:.91rem;line-height:1.75;color:var(--soft)}
.row,.confirm-row {display:flex;align-items:center;gap:.75em}
.row {padding:1.1em 0;border-bottom:1px solid var(--line);justify-content:space-between}
.row small {display:block;margin-top:.3em}
.row button {flex:none;min-height:44px}
.switch {width:50px;display:grid;align-items:center}
.switch i {display:flex;align-items:center;padding:4px;border-radius:20px;height:28px;background:#727971}
.switch i:after {content:'';display:block;width:20px;height:20px;background:white;border-radius:100%}
.switch[aria-checked=true] i {background:var(--red);justify-content:flex-end}
button:disabled {cursor:default;opacity:.55}
[role=status] {font-size:.94rem;color:var(--red);line-height:1.7;margin-top:.8em}
dialog {padding:clamp(18px,5vw,32px);width:min(90%,440px);max-height:90svh;border:none;border-radius:6px;background:var(--paper);color:var(--ink)}
dialog::backdrop {background:#1f2420a1}
.preferences dialog p {font-size:1rem}
.confirm-row {justify-content:flex-end;margin-top:1.4em}
</style>
