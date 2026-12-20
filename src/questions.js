import { animals } from './data.js'

const lore={
  rat:['年画里，哪种动物抬着花轿，半路却遇到了花猫？','《老鼠娶亲》把人间的婚礼搬进鼠群，连吹鼓手也有长尾巴。'],
  ox:['七夕传说中，谁曾开口提醒牛郎避开危险？','传说老牛是金牛星下凡，它留下的牛皮还帮牛郎飞上了天。'],
  tiger:['民间常把哪种猛兽绣在孩子的鞋头，寄托平安长大的心愿？','虎头鞋借猛虎的威风守护孩子，额纹还常被绣成一个“王”字。'],
  rabbit:['月宫传说里，谁举着长杵，一下下捣着仙药？','玉兔捣药是月宫神话中的经典形象，“玉兔”也成了月亮的别称。'],
  dragon:['相传张僧繇给壁画点上眼睛，什么动物便乘云飞去？','画家给两条白龙点上眼睛，它们破壁腾空，留下两条未点睛的龙。'],
  snake:['在西湖借伞的传说里，白素贞原本是哪种动物？','相传白蛇化为白素贞，雨中与许仙同船，借伞又给了两人重逢的机会。'],
  horse:['管仲随军迷路后，让谁走在前面找到了归途？','“老马识途”讲的是人向老马借助经验，找到原来的道路。'],
  goat:['传说中，仙人骑着什么动物来到广州，为百姓带来谷穗？','五只羊口衔谷穗来到广州，广州也因此有了“羊城”的别称。'],
  monkey:['花果山上，谁第一个穿过瀑布，找到了水帘洞？','石猴跳过水帘探明洞府，再回来接同伴，众猴便推他为王。'],
  rooster:['祖逖半夜听见哪种动物的叫声，便起身练武？','“闻鸡起舞”说的正是祖逖听到鸡鸣后起身练武的故事。'],
  dog:['陆机把家书装进竹筒，托哪种动物送信？','陆机的爱犬黄耳带信南下，还把家人的回信送回洛阳。'],
  pig:['在《韩非子》的寓言里，曾子为了兑现对孩子的承诺，杀了哪种家畜？','“曾子杀彘”中的“彘”指猪。曾子希望孩子从父母身上学会守信。']
}
export const questions=animals.flatMap(item=>{
  const [prompt,why]=lore[item.id]
  return [
    {item,kind:'故事',prompt,why},
    {item,kind:'时辰',prompt:'每天 '+item.time+' 这段时间，对应哪个生肖？',
      why:'这是'+item.name[0]+'时，地支“'+item.name[0]+'”配生肖“'+item.name[1]+'”。'+(item.index===0?'子时跨越午夜。':'')},
    {item,kind:'顺序',prompt:'十二生肖中，排在第 '+(item.index+1)+' 位的是哪个生肖？',
      why:item.name+'排在第 '+(item.index+1)+' 位，上一位是'+animals[(item.index+11)%12].name+'，下一位是'+animals[(item.index+1)%12].name+'。'}
  ]
})
export function shuffle(list){
  const result=[...list]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
export function round(retry){
  const targets=shuffle(animals)
  const pool=retry ?? ['故事','故事','时辰','故事','顺序'].map((kind,i)=>
    questions.find(q=>q.kind===kind && q.item===targets[i]))
  return pool.map(q=>{
    const others=shuffle(animals.filter(a=>a.id!==q.item.id)).slice(0,3)
    return {...q,options:shuffle([q.item,...others])}
  })
}
