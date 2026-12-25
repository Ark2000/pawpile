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
// taken apart at all, as when the last two tiles lie on each other.
//
// `tight` from 0 to 1 is how hard it gets. A tight deal is a chain: every pair
// needs a tile that only the pair before sets free, so there are few to choose
// from at any time. The way through visits the `cats` one after the other, evenly
// spread over the game, so that there is always one to look forward to.
export function deal(tiles,faces,rng=Math.random,cats=[],tight=0){
  const links=link(tiles),under=tiles.map(()=>[])
  links.forEach(({up,left,right},i)=>{for(const j of [...up,...left,...right])under[j].push(i)})
  // What has to go before a cat wakes up, with all that lies on top.
  const beds=cats.map(cat=>{
    const all=new Set(tiles.flatMap((t,i)=>covers(t,cat)?[i]:[]))
    for(const i of all)for(const j of links[i].up)all.add(j)
    return all
  })
  for(let n=0;n<200;n++){
    const here=present(tiles),stock=shuffled(faces,rng),got=[],since=tiles.map(()=>-1)
    let left=here.filter(Boolean).length,step=0
    const total=left/2
    tiles.forEach((_,i)=>{if(here[i]&&free(links,here,i))since[i]=0})
    // How many tiles come free when these two go.
    const frees=(a,b)=>{
      here[a]=here[b]=false
      const count=new Set([...under[a],...under[b]].filter(i=>here[i]&&since[i]<0&&free(links,here,i))).size
      here[a]=here[b]=true
      return count
    }
    while(left){
      const open=shuffled(tiles.flatMap((t,i)=>here[i]&&since[i]>=0?[i]:[]),rng)
      if(open.length<2)break
      const next=beds.findIndex(all=>[...all].some(i=>here[i])),due=next>=0&&step>=total*next/cats.length*.92,soon=i=>due&&beds[next].has(i)
      const strict=rng()<tight,latest=Math.max(...open.map(i=>since[i]))
      const a=open.find(soon)??(strict?open.find(i=>since[i]===latest):open[0])
      const rest=open.filter(i=>i!==a),calm=rest.filter(i=>!soon(i)),some=calm.length?calm:rest
      // It has to go on: prefer a partner that sets something free.
      const b=strict?some.reduce((best,i)=>{const f=Math.min(2,frees(a,i));return f>best[1]?[i,f]:best},[some[0],-1])[0]:some[0]
      here[a]=here[b]=false;left-=2;step++
      for(const i of new Set([...under[a],...under[b]]))if(here[i]&&since[i]<0&&free(links,here,i))since[i]=step
      got.push([a,b,stock.pop()])
    }
    if(!left){for(const [a,b,k] of got)tiles[a].k=tiles[b].k=k;return true}
  }
  return false
}
// One face per pair. About half of the kinds are `own`, the pictures of the
// place, and the rest come from all over.
export function stock(count,kinds,own,all,rng=Math.random){
  const mine=shuffled(own,rng).slice(0,Math.ceil(kinds*.6)),others=shuffled(Array.from({length:all},(_,k)=>k).filter(k=>!mine.includes(k)),rng)
  const some=[...mine,...others].slice(0,kinds)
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
// Plays at random: how many pairs lie open at a time on average, and after how
// many the first cat wakes up. `beds` are the tiles over each cat.
function taste(tiles,links,beds,rng){
  const here=present(tiles);let sum=0,steps=0,woke=0
  for(;;){
    const all=pairs(tiles,links,here)
    if(!all.length)return [sum/steps,woke||steps]
    sum+=all.length;steps++
    const [a,b]=all[Math.floor(rng()*all.length)]
    here[a]=here[b]=false
    if(!woke&&beds.some(bed=>!bed.some(i=>here[i])))woke=steps
  }
}
// Deals a level. Of many deals it takes the one that comes closest to `want`
// open pairs at a time and shows a cat soon, for as long as it may think.
export function lay(tiles,faces,{cats,tight,want},rng=Math.random,ms=70){
  const links=link(tiles),beds=cats.map(cat=>tiles.flatMap((t,i)=>covers(t,cat)?[i]:[])),stop=performance.now()+ms;let best,off=Infinity,grip=tight
  for(let n=0;n<40&&(n<4||performance.now()<stop);n++){
    if(!deal(tiles,faces,rng,cats,grip))return false
    let sum=0,woke=0
    for(let k=0;k<4;k++){const [open,first]=taste(tiles,links,beds,rng);sum+=open;woke+=first}
    const d=Math.abs(sum/4-want)+Math.max(0,woke/4-7)*.15
    // Too loose: hold the next deal tighter. Tight enough: ease off again.
    grip=sum/4>want+.2?Math.min(.97,grip+.06):Math.max(tight,grip-.03)
    if(d<off){off=d;best=tiles.map(t=>t.k)}
  }
  tiles.forEach((t,i)=>{t.k=best[i]})
  return true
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
