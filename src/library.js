import { ref, onMounted, onUnmounted } from 'vue'
import { animals } from './data.js'

const valid=new Set(animals.map(a=>a.id))
const session={}
export const keys={saved:'shierchen.saved',seen:'shierchen.seen',size:'shierchen.readingSize',best:'shierchen.quizBest',paused:'shierchen.paused'}
export function useLibrary(animal){
  const saved=ref([])
  const seen=ref([])
  const canStore=ref(true)
  const cleared=ref([])
  const paused=ref(false)
  function pauseHistory(value){
    try{
      localStorage.setItem(keys.paused, String(value))
      paused.value=value
      return true
    }catch{canStore.value=false;return false}
  }
  function clearData(){
    try{
      for(const key of [keys.saved,keys.seen,keys.size,keys.best]){
        localStorage.removeItem(key)
        delete session[key]
      }
      cleared.value=[]
      refresh()
      return true
    }catch{canStore.value=false;return false}
  }
  function get(key){
    let raw
    try { raw=localStorage.getItem(key) } catch { canStore.value=false;raw=session[key] }
    try {
      const ids=JSON.parse(raw || '[]')
      return Array.isArray(ids)?[...new Set(ids.filter(id=>valid.has(id)))]:[]
    } catch {return []}
  }
  function put(key,list){
    const raw=JSON.stringify(list)
    session[key]=raw
    try { localStorage.setItem(key,raw) } catch {canStore.value=false}
  }
  const {saved:savedKey,seen:seenKey}=keys
  function refresh(){
    try{paused.value=localStorage.getItem(keys.paused)==='true'}catch{canStore.value=false}
    saved.value=get(savedKey)
    seen.value=get(seenKey)
  }
  function clearOrRestore(){
    refresh()
    if(cleared.value.length){
      seen.value=[...new Set([...seen.value,...cleared.value])]
      cleared.value=[]
    }else{
      cleared.value=seen.value
      seen.value=[]
    }
    put(seenKey,seen.value)
  }
  function toggle(id){
    refresh()
    saved.value=saved.value.includes(id)?saved.value.filter(x=>x!==id):[id,...saved.value]
    put(savedKey,saved.value)
  }
  function visit(){
    refresh()
    if(animal && !paused.value && seen.value[0]!==animal.id){
      seen.value=[animal.id,...seen.value.filter(id=>id!==animal.id)]
      put(seenKey,seen.value)
    }
  }
  function sync(event){
    if(event.key===seenKey || event.key===null) cleared.value=[]
    refresh()
  }
  onMounted(()=>{
    visit()
    window.addEventListener('storage',sync)
    window.addEventListener('pageshow',visit)
  })
  onUnmounted(()=>{
    window.removeEventListener('storage',sync)
    window.removeEventListener('pageshow',visit)
  })
  return {saved,seen,toggle,canStore,cleared,clearOrRestore,paused,pauseHistory,clearData}
}
