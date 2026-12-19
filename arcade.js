import {openMac,sceneMac,pullBack,releaseMac} from './arcade-camera.js'
import {drawCartridge} from "./cartridges.js"
const $=s=>document.querySelector(s)
const room=$('#arcade'),cabinet=$('#cabinet'),library=$('#shelf'),status=$('#bootStatus'),bay=$('#bay')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const pack=window.arcadePack
const refs={}
function asset(path){
 if(!pack)return 'arcade/'+path
 if(!refs[path])refs[path]=URL.createObjectURL(new Blob([Uint8Array.from(atob(pack[path]),c=>c.charCodeAt(0))],{type:path.endsWith('.css')?'text/css':'text/javascript'}))
 return refs[path]
}
let frame,selected,timer,closing=false,launchTime
function wait(ms){return new Promise(resolve=>setTimeout(resolve,reduced.matches?0:ms))}
export function enablePlay({before,after,sound}){
 $('#playGames').onclick=()=>{
  before()
  document.body.classList.add('playing')
  room.showModal()
  if(!library.dataset.drawn){
   for(const b of room.querySelectorAll('[data-game]'))drawCartridge(b.querySelector('canvas'),b.dataset.game==='doom')
   library.dataset.drawn='true'
  }
  openMac()
  sound(196,.2);sound(294,.32,.09);sound(392,.48,.18)
 }
 async function exit(){
  if(closing)return
  closing=true
  clearTimeout(timer)
  sound(392,.14);sound(196,.32,.11)
  if(frame){
   cabinet.classList.add('eject')
   try{frame.contentWindow.EJS_emulator?.gameManager?.saveSaveFiles()}catch{}
   await wait(500)
   frame.remove();frame=null;window.arcadeSession=null
   cabinet.hidden=true;library.hidden=false
   cabinet.classList.remove('eject','ready')
   sceneMac(false)
   selected.focus({preventScroll:true})
  }else{
   room.classList.add('shut')
   pullBack()
   await wait(1070)
   releaseMac()
   room.close();room.classList.remove('shut')
   document.body.classList.remove('playing')
   after()
  }
  closing=false
 }
 room.oncancel=e=>{e.preventDefault();exit()}
 $('#leaveGames').onclick=exit
 $('#eject').onclick=exit
 function error(){
  clearTimeout(timer)
  status.textContent='Unable to start. Check your connection and WebGL, then eject and retry.'
  status.classList.add('fault')
 }
 window.addEventListener('message',async e=>{
  if(!frame||e.source!==frame.contentWindow||closing)return
  if(e.data?.event==='eject')return exit()
  if(e.data?.event==='failed'){
   console.error('Game error',e.data.detail)
   if(!cabinet.classList.contains('ready'))error()
  }
  if(e.data?.event==='ready'){
   clearTimeout(timer)
   const current=frame
   await wait(Math.max(0,1550-(performance.now()-launchTime)))
   if(frame!==current||closing)return
   cabinet.classList.add('ready')
   frame.contentWindow.focus()
   frame.contentDocument.querySelector('#game').focus()
  }
 })
 for(const button of room.querySelectorAll('[data-game]')){
  button.onclick=()=>{
   if(frame||closing)return
   selected=button
   const game=button.dataset.game,title=button.querySelector('strong').textContent
   window.arcadeSession={game,title,pack}
   sound(146,.28);sound(440,.2,.16)
   $('#gameTitle').textContent=title
   library.hidden=true;cabinet.hidden=false
   sceneMac(true)
   cabinet.dataset.cart=game
   status.textContent='Starting '+title
   status.classList.remove('fault')
   const art=button.querySelector('canvas')
   const cart=art.cloneNode()
   cart.getContext('2d').drawImage(art,0,0)
   status.prepend(cart)
   launchTime=performance.now()
   frame=document.createElement('iframe')
   frame.allow='autoplay; fullscreen; gamepad'
   frame.title=title
   frame.srcdoc='<!doctype html><html><head><link rel="stylesheet" href="'+asset('emulator.css')+'"><style>html,body,#game{margin:0;width:100%;height:100%;background:black;overflow:hidden}</style></head><body><div id="game"></div><script src="'+asset('engine.js')+'"><\/script><script src="'+asset('boot.js')+'"><\/script></body></html>'
   bay.append(frame)
   timer=setTimeout(error,60000)
   $('#eject').focus({preventScroll:true})
  }
 }
}
