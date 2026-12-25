// The rules of the pile, without any drawing. A tile is {z, r, c, k}: its layer,
// row, column and face. Rows and columns may be fractions, and `gone` marks a
// tile that was taken.
const over=(a,b)=>Math.abs(a.c-b.c)<1&&Math.abs(a.r-b.r)<1
const shuffled=(list,rng)=>{
  const a=[...list]
  for(let i=a.length;i>1;){const j=Math.floor(rng()*i--);[a[i],a[j]]=[a[j],a[i]]}
  return a
}
export const build=blocks=>blocks.flatMap(([z,r0,c0,rows])=>rows.flatMap((row,r)=>[...row].flatMap((x,c)=>x==='X'?[{z,r:r0+r,c:c0+c}]:[])))

// Who lies on whom, and who stands beside whom. Needed again only when tiles
// change places.
export function link(tiles){
  return tiles.map(t=>{
    const at={up:[],left:[],right:[]}
    tiles.forEach((o,i)=>{
      if(o===t)return
      if(o.z>t.z&&over(o,t))at.up.push(i)
      if(o.z===t.z&&Math.abs(o.r-t.r)<1&&Math.abs(o.c-t.c)===1)at[o.c<t.c?'left':'right'].push(i)
    })
    return at
  })
}
// A tile can be taken when nothing lies on it and one side is open.
export const free=(links,here,i)=>{
  const {up,left,right}=links[i],there=j=>here[j]
  return !up.some(there)&&!(left.some(there)&&right.some(there))
}
export const present=tiles=>tiles.map(t=>!t.gone)
export function pairs(tiles,links=link(tiles),here=present(tiles)){
  const open=tiles.flatMap((t,i)=>here[i]&&free(links,here,i)?[i]:[]),found=[]
  open.forEach((i,n)=>{for(const j of open.slice(n+1))if(tiles[i].k===tiles[j].k)found.push([i,j])})
  return found
}

// Faces are dealt by taking the pile apart, so there is always a way through.
// `faces` holds one entry per pair. Returns false when the pile cannot be
// taken apart at all, as when the last two tiles lie on each other. The tiles
// over `first`, the place of a cat, are taken as early as possible, so their
// partners lie open from the start.
export function deal(tiles,faces,rng=Math.random,first){
  const links=link(tiles),soon=first?tiles.map(t=>covers(t,first)):[]
  for(let n=0;n<200;n++){
    const here=present(tiles),stock=shuffled(faces,rng),got=[]
    let left=here.filter(Boolean).length
    while(left){
      const open=shuffled(tiles.flatMap((t,i)=>here[i]&&free(links,here,i)?[i]:[]),rng)
      if(open.length<2)break
      const a=open.find(i=>soon[i])??open[0],b=open.find(i=>i!==a&&!soon[i])??open.find(i=>i!==a)
      here[a]=here[b]=false;left-=2
      got.push([a,b,stock.pop()])
    }
    if(!left){for(const [a,b,k] of got)tiles[a].k=tiles[b].k=k;return true}
  }
  return false
}
export function stock(count,kinds,all,rng=Math.random){
  const some=shuffled(Array.from({length:all},(_,k)=>k),rng).slice(0,kinds)
  return Array.from({length:count},(_,i)=>some[i%kinds])
}
// Deal what is left again. When it cannot be solved the way it lies, it is
// spread out on the ground first. Tells whether tiles changed places.
export function redeal(tiles,ground,rng=Math.random){
  const rest=tiles.filter(t=>!t.gone),count={}
  for(const t of rest)count[t.k]=(count[t.k]||0)+1
  const faces=Object.entries(count).flatMap(([k,n])=>Array(n/2).fill(+k))
  if(deal(tiles,faces,rng))return false
  const middle=f=>ground.reduce((s,t)=>s+t[f],0)/ground.length,r=middle('r'),c=middle('c')
  const near=[...ground].sort((a,b)=>Math.hypot(a.r-r,a.c-c)-Math.hypot(b.r-r,b.c-c))
  rest.forEach((t,i)=>Object.assign(t,{z:0,r:near[i].r,c:near[i].c}))
  deal(tiles,faces,rng)
  return true
}

// Play on at random and tell whether everything could be taken.
export function playout(tiles,links,here,rng=Math.random){
  for(;;){
    const all=pairs(tiles,links,here)
    if(!all.length)return !here.some(Boolean)
    const [a,b]=all[Math.floor(rng()*all.length)]
    here[a]=here[b]=false
  }
}
// The pair after which most random games still come out. It thinks for a moment
// and settles for what it knows by then.
export function advise(tiles,ms=45){
  const links=link(tiles),here=present(tiles),all=shuffled(pairs(tiles,links,here),Math.random)
  if(all.length<2)return all[0]
  const wins=all.map(()=>0),stop=performance.now()+ms
  do all.forEach(([a,b],n)=>{
    if(performance.now()>stop)return
    const next=[...here];next[a]=next[b]=false
    if(playout(tiles,links,next))wins[n]++
  });while(performance.now()<stop)
  return all[wins.indexOf(Math.max(...wins))]
}
// A cat sleeps under four ground tiles, or two when its place is half a step
// aside. It wakes when nothing lies on its face any more.
export const covers=(t,[c,r])=>!t.gone&&!t.z&&Math.abs(t.c-c-.5)<.95&&Math.abs(t.r-r-.5)<.95
export const covered=(tiles,cat)=>tiles.some(t=>covers(t,cat))
