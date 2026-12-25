import {travel,placeName} from 'pawkit/places.js'
import {sound} from 'pawkit/sound.js'
import {makeFx} from 'pawkit/fx.js'
import {makeGarden} from 'pawkit/garden.js'
import {nameOf} from 'pawkit/names.js'
import {reduce} from 'pawkit/motion.js'
import {base} from 'pawkit/base.js'
import {levels} from './levels.js'
import {build,link,free,present,pairs,lay,stock,redeal,advise,covered} from './pile.js'
import {kindsOf} from './ramp.js'
import {names,own,badge} from './faces.js'
import {settings} from './settings.js'
import {say} from './words.js'

const $=q=>document.querySelector(q),key='pawpile.v1',faceCount=names.length,coats=7
const TALL=1.18,LIFT=.16,CAT=2.1
const stage=$('#stage'),root=$('#pile'),modal=$('dialog')
let save={}
try{save=JSON.parse(localStorage.getItem(key))||{}}catch{}
if(typeof save!=='object')save={}
save.done??={}
save.zh??=navigator.language.startsWith('zh')
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
const t=(zh,en)=>save.zh?zh:en

const fx=makeFx($('#fx'),stage,$('#sky')),garden=makeGarden($('#garden'))
let audio
const {music,labels:panel}=settings(save,persist,t,()=>audio??=sound(save,()=>music?.position()||0))
audio??=sound(save,()=>music.position())
const buzz=pattern=>{if(!save.muted)navigator.vibrate?.(pattern)}
const spring='cubic-bezier(.3,1.8,.5,1)'
const move=(el,frames,options)=>el.animate(frames,reduce?{duration:1}:options)
for(const name of ['glow','shade'])new Image().src=base+'tiles/'+name+'.webp'

// The current pile. `round` changes with every pile, so that whatever was
// still under way for the last one can tell that it is over.
let place,level,index=0,tiles=[],links=[],cats=[],held=-1,past=[],grown=0,flow=0,round=0,busy=false,over=false
let unit=50

function fit(){
  if(!level)return
  // Upper tiles sit higher on the screen, and sleeping cats may peek out.
  let left=0,right=0,top=0,bottom=0
  for(const {z,r,c} of build(level.blocks)){
    right=Math.max(right,c+1);top=Math.min(top,r*TALL-z*LIFT);bottom=Math.max(bottom,(r+1)*TALL-z*LIFT+.18)
  }
  for(const [c,r] of level.cats){top=Math.min(top,(r+1)*TALL-.8);bottom=Math.max(bottom,(r+1)*TALL+.7)}
  const box=stage.getBoundingClientRect()
  unit=Math.max(20,Math.floor(Math.min((box.width-10)/(right-left),(box.height-8)/(bottom-top),76)*4)/4)
  root.style.setProperty('--w',unit+'px')
  root.style.transform='translate('+-(left+right)/2*unit+'px,'+-(top+bottom)/2*unit+'px)'
}
new ResizeObserver(fit).observe(stage)

// Where something lies on the screen.
const origin=()=>root.getBoundingClientRect()
const spot=({z,r,c})=>{const o=origin();return [o.left+(c+.5)*unit,o.top+(r*TALL-z*LIFT+.6)*unit]}
const den=([c,r])=>{const o=origin();return [o.left+(c+1)*unit,o.top+(r+1)*TALL*unit]}
const pan=x=>x/innerWidth*2-1

const make=(tag,cls,parent)=>{const el=document.createElement(tag);el.className=cls;parent?.append(el);return el}
function fur(el,coat){
  el.style.setProperty('--coat',coat)
  for(const part of ['fur','eye','eye'])make('i',part,el)
}
function seat(tile){
  const {el,z,r,c}=tile
  el.style.setProperty('--c',c);el.style.setProperty('--r',r);el.style.setProperty('--z',z)
  el.style.zIndex=100+z*300+Math.round(r*20+c)
}
// The gallery has eleven pictures to a row.
const paint=(el,k)=>{for(const [name,v] of [['--k',k],['--kx',k%11],['--ky',Math.floor(k/11)]])el.style.setProperty(name,v)}
const show=tile=>paint(tile.el.firstChild,tile.k)
// Note which tiles cannot be taken. They only look different when the player
// switched the assist on. Returns those that just became free.
function shade(){
  const here=present(tiles),opened=[]
  tiles.forEach((tile,i)=>{
    if(tile.gone)return
    const shut=!free(links,here,i)
    if(!shut&&tile.shut)opened.push(tile)
    tile.shut=shut
    tile.el.classList.toggle('shut',shut)
    tile.el.setAttribute('aria-disabled',String(shut))
    tile.el.ariaLabel=t(...names[tile.k])
  })
  return opened
}
function store(){
  const moved=tiles.some((tile,i)=>tile.moved)
  save.level=index
  save.game=over?null:{level:index,k:tiles.map(x=>x.k),gone:tiles.map(x=>x.gone?1:0),at:moved?tiles.map(x=>[x.z,x.r,x.c]):null,awake:cats.map(x=>x.awake?1:0),past,grown}
  persist()
}
// A stored game is only used when it still fits its level.
function stored(n){
  const g=save.game,cells=build(levels[n].blocks)
  if(!g||g.level!==n||g.k?.length!==cells.length||g.awake?.length!==levels[n].cats.length||g.gone.every(Boolean))return
  if(g.k.some(k=>!(k>=0&&k<faceCount)))return
  return g
}

function visit(n){
  const moved=place!==undefined&&place!==n
  place=n
  travel(n);fx.theme(n);audio.theme(n)
  return moved
}
function enter(n,again=false){
  round++;index=n;level=levels[n]
  const moved=visit(level.place)
  const kept=!again&&stored(n)
  held=-1;flow=0;busy=false;over=false;past=kept?kept.past:[];grown=kept?kept.grown:0
  document.body.classList.remove('over')
  note();point()
  tiles=build(level.blocks)
  if(kept)tiles.forEach((tile,i)=>{
    tile.k=kept.k[i];tile.gone=!!kept.gone[i]
    if(kept.at){[tile.z,tile.r,tile.c]=kept.at[i];tile.moved=true}
  })
  else lay(tiles,stock(tiles.length/2,kindsOf(tiles.length/2,level),own[place],faceCount),level)
  links=link(tiles)
  root.replaceChildren()
  const row=$('#cats');row.replaceChildren()
  cats=level.cats.map(([c,r],i)=>{
    const el=make('button','cat',root),mini=make('span','cat awake',row),coat=(n*3+i)%coats
    el.style.setProperty('--x',c);el.style.setProperty('--y',r);el.tabIndex=-1
    fur(el,coat);fur(mini,coat)
    const cat={el,mini,at:[c,r],i,name:nameOf(n,i,t)}
    el.onclick=()=>pet(cat)
    if(kept&&kept.awake[i]){rouse(cat);mini.classList.add('in')}
    return cat
  })
  tiles.forEach((tile,i)=>{
    const el=tile.el=make('button','tile',root)
    make('i','',el);seat(tile);show(tile)
    if(tile.gone)el.classList.add('gone')
    // Tiles answer on press. Keys and screen readers click without one.
    let pressed=false
    el.onpointerdown=e=>{if(e.button===0){pressed=true;tap(i)}}
    el.onpointercancel=el.onblur=()=>{pressed=false}
    el.onclick=e=>{if(e.detail===0&&!pressed)tap(i);pressed=false}
    if(!kept)move(el,[{transform:'translateY(-70vh) rotate('+(i%2?9:-9)+'deg)',opacity:0},{opacity:1,offset:.4},{transform:'none',opacity:1}],{duration:520,delay:Math.min(9,620/tiles.length)*i,fill:'backwards',easing:'cubic-bezier(.3,1.22,.5,1)'})
  })
  fit();shade();labels()
  garden.set(place,grown,n+':'+round)
  if(!kept)audio.unfold()
  store()
  if(!pairs(tiles,links).length)stuck()
  lesson()
  if(moved)note(t('到'+placeName(place,t)+'啦','Welcome to '+placeName(place,t)))
  // Fetch the next landscape before the last pile here is done.
  const next=levels[n+1]?.place
  if(next>place&&n%10>6)new Image().src=base+'land/'+next+'-'+(innerWidth>innerHeight?'wide':'tall')+'.webp'
}

const wobble=(el,ms=320,big=6)=>move(el,[0,-big,big*.8,-big*.5,0].map(d=>({transform:'rotate('+d+'deg)'})),{duration:ms})
function drop(){
  if(held<0)return
  tiles[held].el.classList.remove('on');held=-1
}
function untip(){for(const el of root.querySelectorAll('.tip'))el.classList.remove('tip')}
function tap(i){
  const tile=tiles[i]
  if(!tile||tile.gone||busy||over)return
  const [x]=spot(tile),here=present(tiles)
  untip()
  if(!free(links,here,i)){
    // Whatever is in the way gives a little nod.
    const {up,left,right}=links[i],above=up.filter(j=>here[j])
    audio.miss(pan(x));wobble(tile.el);flow=0
    for(const j of above.length?above:[...left,...right].filter(j=>here[j]))move(tiles[j].el,[{transform:'none'},{transform:'translateY(-7%)'},{transform:'none'}],{duration:320,easing:'ease-out'})
    return
  }
  if(held===i){drop();audio.click();return lesson()}
  if(held>=0&&tiles[held].k===tile.k){const other=held;drop();match(other,i);return}
  drop();held=i
  tile.el.classList.add('on');audio.touch(pan(x));buzz(6)
  lesson()
}

function match(i,j){
  const a=tiles[i],b=tiles[j],now=round,[ax,ay]=spot(a),[bx,by]=spot(b),mx=(ax+bx)/2,my=(ay+by)/2,side=ax<=bx?1:-1
  a.gone=b.gone=true;flow++
  past.push([i,j])
  // They back off a little, meet in the middle and burst.
  for(const [tile,x,y,s] of [[a,ax,ay,-side],[b,bx,by,side]]){
    const {el}=tile,u=unit
    el.style.zIndex=5000;el.classList.add('off')
    tile.flight=move(el,[
      {transform:'translateY(-9%) scale(1.09)',easing:'cubic-bezier(.3,0,.3,1)'},
      {transform:'translate('+(mx-x+s*u*.95)+'px,'+(my-y)+'px) rotate('+s*10+'deg) scale(1.22)',offset:.56,easing:'cubic-bezier(.6,0,.9,.6)'},
      {transform:'translate('+(mx-x+s*u*.4)+'px,'+(my-y)+'px) rotate('+s*-4+'deg) scale(1.2)',offset:.8,easing:'ease-in'},
      {transform:'translate('+(mx-x)+'px,'+(my-y)+'px) scale(.05)'}
    ],{duration:470,fill:'forwards'})
    tile.flight.onfinish=()=>{el.classList.add('gone');tile.flight?.cancel()}
  }
  audio.mark(pan(mx),flow*2,0);buzz(10)
  const big=flow%6===0,bed=garden.next();grown++
  setTimeout(()=>{
    if(now!==round)return
    fx.petals(mx,my,big?16:9,unit*1.15);fx.sparks(mx,my,big?14:7,unit)
    if(big){audio.gold(pan(mx));fx.gust(2.4)}
    else audio.cue(['row','ring','column','patch'][past.length%4],pan(mx))
    fx.seed([mx,my],bed.at,0,()=>{bed.up();if(now===round)audio.sprout(pan(bed.at[0]))})
  },reduce?0:390)
  const opened=shade()
  if(save.assist)for(const tile of opened)move(tile.el,[{transform:'none'},{transform:'translateY(-9%) scale(1.06)',easing:'ease-in'},{transform:'none'}],{duration:380,delay:240+Math.random()*90,easing:'ease-out'})
  const wakes=cats.filter(cat=>!cat.awake&&!covered(tiles,cat.at))
  wakes.forEach((cat,k)=>{cat.awake=true;setTimeout(()=>{if(now===round)wake(cat)},(reduce?0:520)+k*260)})
  over=tiles.every(tile=>tile.gone)
  if(over){save.done[index]=true;busy=true;setTimeout(()=>{if(now===round)finale()},1500+wakes.length*260)}
  $('#undo').disabled=over
  store();lesson()
  if(!over&&!pairs(tiles,links).length)stuck()
}

function rouse(cat){
  cat.awake=true;cat.el.classList.add('awake');cat.el.tabIndex=0;cat.el.ariaLabel=t('摸摸','Pet ')+cat.name
}
const jump=(el,high=26)=>move(el,[
  {transform:'none',easing:'ease-out'},
  {transform:'scale(1.2,.66)',offset:.18,easing:'cubic-bezier(.2,.6,.4,1)'},
  {transform:'translateY(-'+high+'%) scale(.88,1.2)',offset:.44,easing:'cubic-bezier(.5,0,.8,.5)'},
  {transform:'scale(1.16,.8)',offset:.68,easing:'ease-out'},
  {transform:'scale(.96,1.06)',offset:.84},{transform:'none'}
],{duration:820})
function wake(cat){
  const [x,y]=den(cat.at),box=cat.mini.getBoundingClientRect(),now=round
  rouse(cat);cat.el.classList.add('glad')
  // It leaps over everything, then settles among the tiles again. Meanwhile
  // taps go through it to the tiles below.
  Object.assign(cat.el.style,{zIndex:4000,pointerEvents:'none'});jump(cat.el,34)
  setTimeout(()=>Object.assign(cat.el.style,{zIndex:'',pointerEvents:''}),560)
  setTimeout(()=>cat.el.classList.remove('glad'),1300)
  fx.hearts(x,y,6,unit*1.7);fx.petals(x,y,8,unit);fx.gust(3)
  audio.cat(cat.i,pan(x));buzz([12,50,18])
  fx.seed([x,y-unit*.5],[box.left+box.width/2,box.top+box.height/2],.25,()=>{
    if(now!==round)return
    cat.mini.classList.add('in');move(cat.mini,[{transform:'scale(.3)'},{transform:'scale(1.3)',offset:.5},{transform:'none'}],{duration:520,easing:'ease-out'})
  })
  if(!over)note(say('found',t,cat.name))
  if(!save.taught){save.taught=true;point();persist()}
  count()
}
let purring
function pet(cat){
  if(!cat.awake)return
  const [x,y]=den(cat.at)
  audio.mew(cat.i,pan(x));audio.purr(true,pan(x));clearTimeout(purring);purring=setTimeout(()=>audio.purr(false),1500)
  cat.el.classList.add('glad');clearTimeout(cat.calm);cat.calm=setTimeout(()=>cat.el.classList.remove('glad'),1500)
  fx.hearts(x,y,4,unit*1.5);buzz(8)
  move(cat.el,[{transform:'none'},{transform:'scale(1.12,.86)'},{transform:'scale(.95,1.07)'},{transform:'none'}],{duration:460,easing:'ease-out'})
}
// Now and then one of them blinks.
setInterval(()=>{
  const awake=cats.filter(cat=>cat.el.classList.contains('awake'))
  if(!awake.length||document.hidden||reduce)return
  const {el}=awake[Math.floor(Math.random()*awake.length)]
  el.classList.add('blink');setTimeout(()=>el.classList.remove('blink'),140)
},1700)

function finale(){
  const order=[...cats].sort((a,b)=>a.at[0]-b.at[0]),now=round,gap=.28
  note()
  audio.finale(order.map(cat=>pan(den(cat.at)[0])),gap);buzz([14,60,14,60,30])
  order.forEach((cat,k)=>setTimeout(()=>{
    if(now!==round)return
    const [x,y]=den(cat.at)
    cat.el.classList.add('glad');jump(cat.el);fx.sparks(x,y,9,unit*1.2);fx.hearts(x,y,2,unit*1.4)
  },k*gap*1000))
  fx.gust(5);fx.shower(44)
  setTimeout(()=>{
    if(now!==round)return
    order.forEach(cat=>cat.el.classList.remove('glad'))
    busy=false
    ending();document.body.classList.add('over')
  },order.length*gap*1000+500)
}
const following=()=>levels.findIndex((_,n)=>n>index&&!save.done[n])
function ending(){
  const next=following(),all=levels.every((_,n)=>save.done[n]),go=$('#card .go')
  $('#card h2').textContent=all&&index===levels.length-1?t('七个地方的猫都醒啦','Every cat in all seven places is awake'):say('won',t)
  $('#card p').textContent=t('第 '+(index+1)+' 关 · '+cats.length+' 只猫 · '+tiles.length/2+' 对牌','Level '+(index+1)+' · '+cats.length+' cats · '+tiles.length/2+' pairs')
  const to=next>=0?next:(index+1)%levels.length
  const there=levels[to].place
  go.textContent=there===place?t('下一堆','Next pile'):t('去'+placeName(there,t),'To '+placeName(there,t))
  go.onclick=()=>enter(to,true)
}

// Tiles left without a pair are no dead end. A cat rolls over in its sleep.
function stuck(){
  const now=round
  busy=true
  setTimeout(()=>{
    if(now!==round)return
    note(say('stuck',t));mix()
  },1000)
}
function mix(){
  const now=round
  busy=true;drop();untip();past=[];flow=0
  const spread=redeal(tiles,build(level.blocks).filter(tile=>!tile.z))
  if(spread){for(const tile of tiles)tile.moved=true;links=link(tiles)}
  audio.unfold();fx.gust(2.6)
  const wide=Math.max(...tiles.map(tile=>tile.c))||1
  for(const tile of tiles)if(!tile.gone)move(tile.el,[{transform:'none',easing:'ease-in'},{transform:'translateY(-8%) scale(.06,1.08)',easing:'ease-out'},{transform:'none'}],{duration:440,delay:tile.c/wide*180})
  setTimeout(()=>{
    if(now!==round)return
    for(const tile of tiles)if(!tile.gone){show(tile);if(spread)seat(tile)}
    busy=false;shade();count();store();lesson()
  },reduce?0:310)
}
$('#mix').onclick=()=>{if(!busy&&!over)mix()}
$('#undo').onclick=()=>{
  if(busy||over||!past.length)return
  drop();untip();flow=0
  for(const i of past.pop()){
    const tile=tiles[i]
    if(tile.flight){tile.flight.onfinish=null;tile.flight.cancel();tile.flight=null}
    tile.gone=false;tile.shut=true
    tile.el.classList.remove('gone','off');seat(tile)
    move(tile.el,[{transform:'scale(0) rotate(-20deg)'},{transform:'none'}],{duration:340,easing:spring})
  }
  garden.pull();grown=Math.max(0,grown-1)
  audio.erase(0);shade();count();store();lesson()
}
$('#hint').onclick=()=>{
  if(busy||over)return
  const pair=advise(tiles)
  if(!pair)return
  drop();untip();audio.flow()
  for(const i of pair){const {el}=tiles[i];void el.offsetWidth;el.classList.add('tip');wobble(el,700,7)}
}
root.addEventListener('animationend',e=>{if(e.animationName==='tip')e.target.classList.remove('tip')})

// One line of text above the buttons.
let hiding
function note(text,stay){
  const el=$('#note')
  clearTimeout(hiding)
  if(!text){el.classList.remove('up');return}
  el.textContent=text;el.classList.add('up')
  if(!stay)hiding=setTimeout(()=>el.classList.remove('up'),2600)
}
// The first pile explains itself. A paw points at a pair, then the rest is told
// while playing. It is over when the first cat wakes up.
const hand=document.createElement('i')
hand.id='hand'
function point(tile){
  if(!tile){hand.remove();return}
  if(!hand.isConnected)root.append(hand)
  for(const f of ['c','r','z'])hand.style.setProperty('--'+f,tile[f])
}
function lesson(){
  if(save.taught||over||busy)return point()
  const taken=past.length
  if(taken>=2){point();note(t('底下睡着小猫，把盖着它的牌都收走吧','Cats are asleep down there. Clear the tiles on top of them'),true);return}
  const found=pairs(tiles,links),pair=held>=0&&found.find(p=>p.includes(held))||found[0]
  if(pair)point(tiles[pair[0]===held?pair[1]:pair[0]])
  note(taken?t('上面没压着牌，左边或右边空着，才拿得走','A tile must have nothing on top, and its left or right side open'):t('点两张一样的牌，就能收走它们','Tap two matching tiles to collect them'),true)
}

function count(){
  $('#cats').ariaLabel=t('找到 '+cats.filter(cat=>cat.awake).length+' / '+cats.length+' 只猫',cats.filter(cat=>cat.awake).length+' of '+cats.length+' cats found')
  $('#undo').disabled=!past.length||over
}
function labels(){
  document.documentElement.lang=save.zh?'zh-CN':'en'
  $('#theme').textContent=placeName(place,t)
  $('#level').textContent=t('第 '+(index+1)+' 关','Level '+(index+1))
  $('#levels').title=t(...level.name)
  $('#undo span').textContent=t('撤销','Undo')
  $('#hint span').textContent=t('提示','Hint')
  $('#mix span').textContent=t('重排','Shuffle')
  $('#close').ariaLabel=t('关闭','Close')
  cats.forEach((cat,i)=>{cat.name=nameOf(index,i,t);if(cat.awake)rouse(cat)})
  shade();count();panel();music.musicTheme(place)
}

function open(title,html){
  $('dialog h2').innerHTML=title;$('article').innerHTML=html
  modal.showModal()
}
// A small picture of the pile, one felt tile after the other.
function picture(canvas,{blocks}){
  const list=build(blocks),ratio=2,W=66*ratio,H=70*ratio,ctx=canvas.getContext('2d')
  canvas.width=W;canvas.height=H
  const cols=Math.max(...list.map(x=>x.c))+1,rows=Math.max(...list.map(x=>x.r))+1,u=Math.min((W-6)/cols,(H-14)/(rows*TALL+.2))
  ctx.translate((W-cols*u)/2,(H-rows*TALL*u)/2)
  for(const {z,r,c} of list.sort((a,b)=>a.z-b.z||a.r-b.r)){
    const x=c*u,y=(r*TALL-z*LIFT)*u,box=(dy,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x+.03*u,y+dy*u,.94*u,1.14*u,.16*u);ctx.fill()}
    box(.3,'#3b20103d');box(.18,'#5c9c50');box(0,['#ecdcbb','#f6ead0','#fdf6e6','#ffffff'][z])
  }
}
$('#levels').onclick=()=>{
  audio.click()
  choose(place)
}
// Ten piles of one place, and the seven places to pick from.
function choose(at){
  const here=levels.map((l,n)=>[l,n]).filter(([l])=>l.place===at),spots=Object.keys(badge).map(Number)
  const count=p=>levels.filter((l,n)=>l.place===p&&save.done[n]).length
  const html='<div class="spots">'+spots.map(p=>'<button aria-pressed="'+(p===at)+'" aria-label="'+placeName(p,t)+'"'+(count(p)===10?' class="done"':'')+'><i></i></button>').join('')+'</div><div class="list">'+here.map(([l,n])=>'<button class="'+(save.done[n]?'done ':'')+(n===index?'current':'')+'"><canvas></canvas><span>'+(n+1)+' · '+t(...l.name)+'</span></button>').join('')+'</div>',title=placeName(at,t)+'<small>'+count(at)+' / 10</small>'
  if(modal.open){$('dialog h2').innerHTML=title;$('article').innerHTML=html}
  else open(title,html)
  document.querySelectorAll('.spots button').forEach((button,k)=>{
    paint(button.firstChild,badge[spots[k]])
    button.onclick=()=>{audio.click();choose(spots[k]);document.querySelectorAll('.spots button')[k].focus()}
  })
  document.querySelectorAll('.list button').forEach((button,k)=>{
    const n=here[k][1]
    picture(button.firstChild,levels[n])
    button.onclick=()=>{modal.close();if(n!==index||over)enter(n)}
  })
}
$('#help').onclick=()=>{
  $('#volume').hidePopover()
  open(t('怎么玩？','How to play'),t(
    '<p>点两张一样的牌，把它们收走。上面没有压着牌、左右至少空着一边的牌才能拿。想轻松点，可以在设置里打开辅助，让拿不了的牌变暗。</p><p>牌堆底下睡着小猫。盖着它的牌都收走，它就醒了。醒着的猫随时可以摸。</p><p>没有时间限制，也不会输。没有能配的牌时，猫咪会翻个身，把牌重新排好。撤销、提示和重排都可以随便用。</p>',
    '<p>Tap two matching tiles to collect them. A tile can be taken when nothing lies on it and its left or right side is open. For an easier game, switch on the assist in the settings to dim blocked tiles.</p><p>Cats are asleep under the pile. Clear the tiles on top of one and it wakes up. You can pet a cat that is awake whenever you like.</p><p>There is no timer and no way to lose. When no pair is left, a cat rolls over and shuffles the tiles. Undo, hints and shuffles are free.</p>')+'<button class="go">'+t('开始吧','Let’s play')+'</button>')
  $('article .go').onclick=()=>modal.close()
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('#lang').onclick=()=>{save.zh=!save.zh;labels();if(over)ending();note();lesson();persist()}
addEventListener('resize',fit)

enter(levels[save.level]?save.level:0)
