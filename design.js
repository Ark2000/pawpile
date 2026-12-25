// node design.js [place]: turns the drawings in shapes.js into piles.json.
// Tries many ways to stack each one, plays them with the real rules and keeps
// the one with the best rhythm. The same drawing always gives the same pile.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {shapes} from './shapes.js'
import {ramp,kindsOf,openness} from './ramp.js'
import {build,link,deal,stock,pairs,present,covers,covered} from './pile.js'
const only=process.argv[2],file='piles.json',tries=900,games=14
const chance=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// Pairs to aim for: each place starts gently, and later places reach higher.
const aim=(place,n)=>Math.round(17+(place-6)*.9+n*(2.7+(place-6)*.14))
const sleepers=(place,n)=>Math.min(5,2+Math.floor((n+1)/2.4+(place-6)*.12))

const tilesOf=(z,r0,c0,rows)=>build([[z,r0,c0,rows]])
const rests=(t,below)=>below.reduce((s,o)=>s+Math.max(0,1-Math.abs(o.c-t.c))*Math.max(0,1-Math.abs(o.r-t.r)),0)>.99
function layer(z,below,width,even,rng){
  // Half a step aside as often as not, but on the axis of a drawing that has one.
  const dr=rng()<.7?.5:0,wide=Math.max(...below.map(t=>t.c))-Math.min(...below.map(t=>t.c)),dc=even?(rng()<.7?.5:0):(rng()<.5?.5:0)
  const r0=Math.min(...below.map(t=>t.r)),c0=Math.min(...below.map(t=>t.c)),mid=(width-1)/2,all=[]
  for(let r=r0+dr;r<r0+9;r++)for(let c=c0+dc;c<=c0+wide;c++){const t={z,r,c};if(rests(t,below))all.push(t)}
  if(!all.length)return []
  // Keep a window of it, or a hill, or two of them beside each other.
  const rs=all.map(t=>t.r),low=Math.min(...rs),high=Math.max(...rs),cr=low+(high-low)*(.25+rng()*.5),hr=.6+rng()*(high-low)*.62,hc=.6+rng()*wide*.55,kind=rng(),gap=1+rng()*1.6
  return all.filter(t=>{
    const x=Math.abs(t.c-mid),y=Math.abs(t.r-cr)
    if(kind<.45)return x<=hc&&y<=hr
    if(kind<.8)return (x/(hc+.3))**2+(y/(hr+.3))**2<=1.05
    return x>=gap&&x<=gap+hc&&y<=hr
  })
}
function stack(shape,target,rng){
  const width=shape.rows[0].length,even=shape.rows.every(row=>row===[...row].reverse().join('')),layers=[tilesOf(0,0,0,shape.rows)]
  let count=layers[0].length
  for(let z=1;z<4&&count<target*2;z++){
    let next=layer(z,layers[z-1],width,even,rng)
    const room=target*2+2-count
    if(next.length>room)next=next.filter(t=>Math.abs(t.r-next.reduce((s,o)=>s+o.r,0)/next.length)<=Math.sqrt(room)/2)
    if(next.length>room||next.length<2)break
    layers.push(next);count+=next.length
  }
  // One too many: a tile of the top goes, from the axis if there is one.
  if(count%2){
    const mid=(width-1)/2
    for(let z=layers.length-1;z>=0;z--){
      const axis=layers[z].filter(t=>t.c===mid&&!layers[z+1]?.some(o=>Math.abs(o.r-t.r)<1&&Math.abs(o.c-t.c)<1))
      const pick=axis.length?axis[axis.length-1]:!even&&layers[z][layers[z].length-1]
      if(!pick||layers[z+1]?.some(o=>Math.abs(o.r-pick.r)<1&&Math.abs(o.c-pick.c)<1))continue
      layers[z].splice(layers[z].indexOf(pick),1);count--;break
    }
    if(count%2)return
  }
  return layers.filter(l=>l.length)
}
function blocks(layers){
  return layers.map((list,z)=>{
    const r0=Math.min(...list.map(t=>t.r)),c0=Math.min(...list.map(t=>t.c)),h=Math.max(...list.map(t=>t.r))-r0,w=Math.max(...list.map(t=>t.c))-c0
    return [z,r0,c0,Array.from({length:h+1},(_,r)=>Array.from({length:w+1},(_,c)=>list.some(t=>t.r===r0+r&&t.c===c0+c)?'X':'.').join(''))]
  })
}
// One cat peeks out at the edge, the others lie deep and far from each other.
function beds(tiles,count,rng){
  const ground=tiles.filter(t=>!t.z),width=Math.max(...ground.map(t=>t.c)),height=Math.max(...ground.map(t=>t.r)),edge=[],deep=[]
  for(let r=-.5;r<height;r+=.5)for(let c=0;c<=width-1;c+=.5){
    const on=ground.filter(t=>covers(t,[c,r])).length,over=tiles.filter(t=>t.z&&Math.abs(t.c-c-.5)<1&&Math.abs(t.r-r-.5)<1).length
    if(r%1&&r>=0&&c%1)continue
    if(on===2&&(r===-.5||!Number.isInteger(c)||!Number.isInteger(r))&&!over)edge.push([c,r])
    else if(on===4&&Number.isInteger(c)&&Number.isInteger(r))deep.push([c,r])
  }
  if(!edge.length)return
  const got=[edge[Math.floor(rng()*edge.length)]]
  for(let k=0;k<60&&got.length<count;k++){
    const bed=deep[Math.floor(rng()*deep.length)]
    if(bed&&got.every(g=>Math.max(Math.abs(g[0]-bed[0]),Math.abs(g[1]-bed[1])*1.1)>=1.9))got.push(bed)
  }
  // After the one at the edge, those with the least on top come first.
  const heavy=bed=>tiles.filter(t=>Math.abs(t.c-bed[0]-.5)<1.4&&Math.abs(t.r-bed[1]-.5)<1.4).length
  return got.length===count?[got[0],...got.slice(1).sort((a,b)=>heavy(a)-heavy(b))]:undefined
}
function play(level,hard,rng){
  const tiles=build(level.blocks),wakes=[];let stuck=0,open=0,steps=0
  for(let g=0;g<games;g++){
    for(const t of tiles)delete t.gone
    if(!deal(tiles,stock(tiles.length/2,kindsOf(tiles.length/2,hard),[],55,rng),rng,level.cats,hard.tight))return
    const links=link(tiles),at=[];let step=0
    for(;;){
      const found=pairs(tiles,links);if(!found.length)break
      open+=found.length;steps++
      const [a,b]=found[Math.floor(rng()*found.length)];tiles[a].gone=tiles[b].gone=true;step++
      level.cats.forEach((cat,c)=>{if(at[c]===undefined&&!covered(tiles,cat))at[c]=step})
    }
    if(tiles.some(t=>!t.gone))stuck++
    wakes.push(level.cats.map((_,c)=>at[c]??tiles.length/2).sort((a,b)=>a-b))
  }
  return {wakes:level.cats.map((_,k)=>wakes.reduce((s,w)=>s+w[k],0)/games),stuck:stuck/games,open:open/steps}
}
function design(place,n){
  const shape=shapes[place][n],ground=shape.rows.join('').replace(/\./g,'').length,target=Math.max(aim(place,n),Math.ceil(ground*.62)),count=sleepers(place,n)
  let best
  for(let k=0;k<tries;k++){
    const rng=chance(place*1e6+n*1e4+k),layers=stack(shape,target,rng);if(!layers)continue
    const level={name:shape.name,blocks:blocks(layers)},tiles=build(level.blocks),size=tiles.length/2
    const cats=beds(tiles,count,rng);if(!cats)continue
    level.cats=cats
    const off=Math.abs(size-target)/target;if(best&&off*3>best.cost)continue
    const seen=play(level,ramp(place,n),rng);if(!seen)continue
    // Cats should wake evenly: the first soon, the last near the end.
    const {wakes,stuck,open}=seen,ideal=k=>count===1?.5:.2+.74*k/(count-1)
    const rhythm=wakes.reduce((s,w,k)=>s+Math.abs(w/size-ideal(k)),0)/count,late=Math.max(0,wakes[0]-9)/9
    const cost=off*3+rhythm*4+late*1.5+Math.max(0,.0+(3-layers.length)*.35)+Math.max(0,stuck-.3)*2+Math.abs(open-openness(place,n))*1.3
    if(!best||cost<best.cost)best={cost,level,size,layers:layers.length,seen}
  }
  if(!best)throw Error('no pile for '+shape.name[1])
  const {seen}=best
  console.log(place,String(n+1).padStart(2),shape.name[1].padEnd(16),best.size+'/'+target,'pairs',best.layers,'layers | open',seen.open.toFixed(1),'stuck',Math.round(seen.stuck*100)+'% wakes',seen.wakes.map(w=>w.toFixed(0)).join(' '),'cost',best.cost.toFixed(2))
  return best.level
}
const made=existsSync(file)?JSON.parse(readFileSync(file)):{}
for(const place of only?[only]:Object.keys(shapes))made[place]=shapes[place].map((_,n)=>design(+place,n))
if(only)writeFileSync('piles.'+only+'.json',JSON.stringify(made[only]))
else writeFileSync(file,'{\n'+Object.entries(made).map(([p,l])=>'"'+p+'":[\n'+l.map(x=>JSON.stringify(x)).join(',\n')+'\n]').join(',\n')+'\n}\n')
