const lines={
  found:[
    ['挖到{0}啦！','You dug out {0}!'],
    ['{0}伸了个懒腰，早呀','{0} stretches. Good morning!'],
    ['原来{0}睡在这里','So this is where {0} sleeps'],
    ['{0}抖抖毛，醒了','{0} shakes its fur and wakes up']
  ],
  stuck:[['没有能配的牌了，猫咪翻了个身','No pairs left, so a cat rolled over'],['猫咪打了个滚，牌都换了位置','A cat rolled over and shuffled the tiles']],
  won:[['猫咪都醒啦','Everyone is awake'],['一只都没落下','You found every cat'],['今天也很棒','Lovely work']]
}
const turn={}
// Phrases take turns, so the same one never shows twice in a row.
export function say(kind,t,...values){
  const list=lines[kind]
  turn[kind]=((turn[kind]??Math.floor(Math.random()*list.length))+1)%list.length
  return t(...list[turn[kind]]).replace(/\{(\d)\}/g,(_,k)=>values[k])
}
