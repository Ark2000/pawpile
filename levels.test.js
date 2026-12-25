// node levels.test.js [games]: checks every level and plays it at random.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build,link,lay,stock,pairs,present,covered,redeal,advise,free} from './pile.js'
import {levels} from './levels.js'
import {kindsOf} from './ramp.js'
import {names,own,badge} from './faces.js'
const games=+process.argv[2]||30,all=names.length
// The names follow the picture sheet of Pawkit.
const sheet=JSON.parse(readFileSync(new URL('../pawkit/kit/tiles.json',import.meta.url))).gallery,plain={palm:'Palm tree',can:'Watering can',sakura:'Blossom',snow:'Snowflake',hive:'Beehive',wagasa:'Parasol',basket:'Fruit basket',glowflower:'Glowing flower',jar:'Jar of stars',syrup:'Maple syrup',teabench:'Tea bench',xmastree:'Christmas tree',maple:'Maple leaf'}
assert.equal(sheet.length,all)
sheet.forEach((id,k)=>assert.equal(names[k][1].toLowerCase().replace(/ /g,''),(plain[id]??id).toLowerCase().replace(/ /g,''),id))
assert.equal(levels.length,70)
for(const p of Object.keys(badge)){assert.equal(levels.filter(l=>l.place===+p).length,10);assert(own[p].includes(badge[p]));assert(own[p].every(k=>k<all)&&new Set(own[p]).size===own[p].length)}
let bad=0
const hard=[]
levels.forEach((level,n)=>{
  const tiles=build(level.blocks),report=[],half=tiles.length/2
  if(tiles.length%2)report.push('odd')
  // Nothing floats: a tile rests on tiles below over most of its area.
  for(const t of tiles)if(t.z){
    const rest=tiles.filter(o=>o.z===t.z-1).reduce((s,o)=>s+Math.max(0,1-Math.abs(o.c-t.c))*Math.max(0,1-Math.abs(o.r-t.r)),0)
    if(rest<.99)report.push('floats z'+t.z+' r'+t.r+' c'+t.c+' '+rest)
  }
  for(const [i,a] of tiles.entries())for(const b of tiles.slice(i+1))if(a.z===b.z&&Math.abs(a.r-b.r)<1&&Math.abs(a.c-b.c)<1)report.push('two tiles in one place')
  if(Math.max(...tiles.map(t=>t.c))>7||Math.max(...tiles.map(t=>t.r))>8||Math.min(...tiles.map(t=>Math.min(t.r,t.c)))<0)report.push('too big')
  for(const cat of level.cats)if(!covered(tiles,cat))report.push('bare cat '+cat)
  for(const [c] of level.cats)if(c<0||c+1>Math.max(...tiles.map(t=>t.c)))report.push('cat sticks out '+c)
  if(report.length){bad++;console.log(n+1,level.name[1],tiles.length,report.join('; '));return}
  const wake=[];let dead=0,spread=0,open=0,steps=0,start=0
  for(let g=0;g<games;g++){
    const fresh=build(level.blocks);fresh.forEach((t,i)=>{delete tiles[i].gone;Object.assign(tiles[i],t)})
    assert(lay(tiles,stock(half,kindsOf(half,level),own[level.place],all),level))
    const rounds=[];let step=0,links=link(tiles),stuck=false
    const count={};for(const t of tiles)count[t.k]=(count[t.k]||0)+1
    assert(Object.values(count).every(c=>c%2===0))
    start+=pairs(tiles,links).length
    while(tiles.some(t=>!t.gone)){
      const found=pairs(tiles,links)
      if(!found.length){
        stuck=true
        if(redeal(tiles,build(level.blocks).filter(t=>!t.z))){spread++;links=link(tiles)}
        assert(pairs(tiles,links).length)
        continue
      }
      open+=found.length;steps++
      const [a,b]=found[Math.floor(Math.random()*found.length)]
      const here=present(tiles);assert(free(links,here,a)&&free(links,here,b)&&tiles[a].k===tiles[b].k)
      tiles[a].gone=tiles[b].gone=true;step++
      level.cats.forEach((cat,c)=>{if(rounds[c]===undefined&&!covered(tiles,cat))rounds[c]=step})
    }
    if(stuck)dead++
    wake.push([...rounds].sort((a,b)=>a-b))
  }
  const mean=k=>wake.reduce((s,w)=>s+w[k],0)/games
  hard.push(open/steps)
  console.log(String(n+1).padStart(2),level.name[1].padEnd(16),half+' pairs','| open at the start',(start/games).toFixed(1),'on average',(open/steps).toFixed(1),'| cats wake at',level.cats.map((_,k)=>mean(k).toFixed(0)).join(' '),'| stuck',Math.round(100*dead/games)+'%','spread',spread)
  // The first cat comes soon, and pairs are never everywhere.
  assert(mean(0)<=11,'first cat too late');assert(open/steps<3.4,'too easy')
})
assert(!bad,'some levels are broken')
const part=(a,b)=>hard.slice(a,b).reduce((s,x)=>s+x,0)/(b-a)
console.log('pairs open at a time: meadow',part(0,10).toFixed(1),'middle',part(30,40).toFixed(1),'last place',part(60,70).toFixed(1))
assert(part(60,70)<part(30,40)&&part(30,40)<part(0,10),'it should get harder')
// A hinted game hardly ever gets stuck.
let lost=0
for(const n of [9,39,69])for(let g=0;g<4;g++){
  const l=levels[n],tiles=build(l.blocks),half=tiles.length/2
  lay(tiles,stock(half,kindsOf(half,l),own[l.place],all),l)
  for(;;){const p=advise(tiles,8);if(!p)break;for(const i of p)tiles[i].gone=true}
  if(tiles.some(t=>!t.gone))lost++
}
console.log('hints get stuck in',lost,'of 12');assert(lost<=2)
