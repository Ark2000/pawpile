// The panel behind the button in the corner: levels of music and effects,
// motion, assist and language.
import {musicControl} from 'pawkit/music.js'
import {calm} from 'pawkit/motion.js'
const $=q=>document.querySelector(q)

export function settings(save,persist,t,audio){
  save.bgm??=75
  save.sfx??=100
  calm(!!save.still)
  function slider(name,enabled){
    const input=$('#'+name)
    input.value=enabled?save[name]:0
    input.style.setProperty('--at',input.value+'%')
    $('output[for="'+name+'"]').value=input.value+'%'
  }
  const music=musicControl($('#music'),save,persist,t,gain=>audio().musicGain(gain),slider)
  function effects(){
    const on=!save.muted,button=$('#sound')
    slider('sfx',on)
    button.setAttribute('aria-pressed',String(on))
    button.ariaLabel=t('音效','Sound effects')
    audio().volume()
    if(!on)audio().stop()
  }
  $('#sound').onclick=()=>{save.muted=!save.muted;effects();persist();audio().touch(0)}
  $('#bgm').oninput=e=>{
    const value=e.target.valueAsNumber
    if(value)save.bgm=value
    save.music=value>0
    music.sync();persist()
  }
  $('#sfx').oninput=e=>{
    const value=e.target.valueAsNumber
    if(value)save.sfx=value
    save.muted=!value
    effects();persist()
  }
  $('#sfx').onchange=()=>audio().touch(0)
  $('#motion').onclick=()=>{save.still=!save.still;calm(save.still);labels();persist()}
  $('#assist').onclick=()=>{save.assist=!save.assist;labels();persist();audio().click()}
  function labels(){
    $('#mixer').ariaLabel=t('设置','Settings')
    $('#bgmLabel').textContent=t('背景音乐','Music')
    $('#sfxLabel').textContent=t('音效','Sound effects')
    $('#motionLabel').textContent=t('动画效果','Motion')
    $('#motion').setAttribute('aria-pressed',String(!save.still))
    $('#assistLabel').textContent=t('辅助：拿不了的牌变暗','Assist: dim blocked tiles')
    $('#assist').setAttribute('aria-pressed',String(!!save.assist))
    document.body.classList.toggle('assist',!!save.assist)
    $('#lang').textContent=t('English','中文')
    $('#help').textContent=t('玩法说明','How to play')
    effects()
  }
  return {music,labels}
}
