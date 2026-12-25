// node levels.test.js [games]: checks every level and plays it at random.
import assert from 'node:assert/strict'
import {covers,build,link,deal,stock,pairs,present,covered,redeal,advise,free} from './pile.js'
import {levels} from './levels.js'
const games=+process.argv[2]||150,all=18
let bad=0
levels.forEach((level,n)=>{
  const tiles=build(level.blocks),report=[]
  const odd=tiles.length%2
  // Nothing floats: a tile rests on tiles below over most of its area.
  for(const t of tiles)if(t.z){
    const rest=tiles.filter(o=>o.z===t.z-1).reduce((s,o)=>s+Math.max(0,1-Math.abs(o.c-t.c))*Math.max(0,1-Math.abs(o.r-t.r)),0)
    if(rest<.99)report.push('floats z'+t.z+' r'+t.r+' c'+t.c+' '+rest)
  }
  for(const cat of level.cats)if(!covered(tiles,cat))report.push('bare cat '+cat)
  if(odd||report.length){bad++;console.log(n+1,level.name[1],tiles.length,'ODD'.repeat(odd),report.join('; '));return}
  const wake=[];let dead=0,spread=0,open=0
  for(let g=0;g<games;g++){
    for(const t of tiles)delete t.gone
    const fresh=build(level.blocks);fresh.forEach((t,i)=>Object.assign(tiles[i],t))
    assert(deal(tiles,stock(tiles.length/2,level.kinds,all),Math.random,level.cats[0]))
    const rounds=[];let step=0,links=link(tiles),stuck=false
    const count={};for(const t of tiles)count[t.k]=(count[t.k]||0)+1
    assert(Object.values(count).every(c=>c%2===0))
    open+=pairs(tiles,links).length
    while(tiles.some(t=>!t.gone)){
      const found=pairs(tiles,links)
      if(!found.length){
        stuck=true
        if(redeal(tiles,build(level.blocks).filter(t=>!t.z))){spread++;links=link(tiles)}
        assert(pairs(tiles,links).length)
        continue
      }
      // Half of the games are played by someone who wants to see a cat.
      const wanted=g%2?found.filter(p=>level.cats.some((cat,c)=>rounds[c]===undefined&&p.some(i=>covers(tiles[i],cat)))):[],choice=wanted.length?wanted:found
      const [a,b]=choice[Math.floor(Math.random()*choice.length)]
      const here=present(tiles);assert(free(links,here,a)&&free(links,here,b)&&tiles[a].k===tiles[b].k)
      tiles[a].gone=tiles[b].gone=true;step++
      level.cats.forEach((cat,c)=>{if(rounds[c]===undefined&&!covered(tiles,cat))rounds[c]=step})
    }
    if(stuck)dead++
    wake.push([...rounds].sort((a,b)=>a-b))
  }
  const mean=(k,odd)=>{const some=wake.filter((_,g)=>g%2===odd);return (some.reduce((s,w)=>s+w[k],0)/some.length).toFixed(0)}
  console.log(String(n+1).padStart(2),level.name[1].padEnd(15),tiles.length/2+' pairs','| first choices',(open/games).toFixed(1),'| cats wake at',level.cats.map((_,k)=>mean(k,0)).join(' '),'at random,',level.cats.map((_,k)=>mean(k,1)).join(' '),'on purpose | stuck',Math.round(100*dead/games)+'%','spread',spread)
})
assert(!bad,'some levels are broken')
// A hinted game gets stuck less often than a random one.
const rate=(pick,count=12)=>{let lost=0;for(let g=0;g<count;g++){const tiles=build(levels[5].blocks);deal(tiles,stock(tiles.length/2,12,all));for(;;){const p=pick(tiles);if(!p)break;for(const i of p)tiles[i].gone=true}if(tiles.some(t=>!t.gone))lost++}return lost/count}
const smart=rate(t=>advise(t,8));assert(smart<=.2,'hints get stuck in '+smart)
console.log('hints get stuck in',Math.round(smart*100)+'%')
