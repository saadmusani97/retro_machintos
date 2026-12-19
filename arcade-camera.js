import {arcadePose} from './machine.js'
const panel=document.getElementById('tube'),room=document.getElementById('arcade'),view=document.getElementById('view')
const original=view.nextSibling,zoom=document.getElementById('changeView')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let scene='shelf',wide=false,current,animation
function shot(type){
 const w=innerWidth,h=innerHeight
 const play=type==='game',desk=type==='desk',intro=type==='intro'
 const far=desk||intro
 const width=far?Math.min(.38*w,.30*h):Math.min(w*(play?.898:.798),Math.min(h*(play?1.01:.84),(h-146)*4/3+(h<=525?196:0)))
 return {x:w*.5-(far?width*.085:0),y:far?h*.49-width*.224:h*(play?.5:.46),
  width,pitch:far?.151:0,yaw:intro?-.47:desk?-.13:0}
}
function render(value){current=value;arcadePose(value,panel)}
function move(type,duration,delay=0){
 cancelAnimationFrame(animation)
 const from=current,start=performance.now()+delay
 if(reduced.matches)return render(shot(type))
 function tick(time){
  if(time>=start){
   const t=Math.min(1,(time-start)/duration),ease=t<.5?4*t**3:1-4*(1-t)**3
   const target=shot(type)
   for(const k in target)target[k]=from[k]+(target[k]-from[k])*ease
   render(target)
   if(t===1)return
  }
  animation=requestAnimationFrame(tick)
 }
 animation=requestAnimationFrame(tick)
}
function mode(){
 room.classList.toggle('wideView',wide)
 room.classList.toggle('inGame',scene==='game')
 zoom.textContent=wide?'Zoom in':'Full Mac'
 zoom.setAttribute('aria-pressed',String(wide))
}
export function openMac(){
 room.prepend(view)
 view.style.opacity=1
 wide=false;scene='shelf';mode()
 render(shot('intro'))
 move('shelf',1050,460)
}
export function sceneMac(game){
 scene=game?'game':'shelf'
 if(!game)wide=false
 mode()
 move(wide?'desk':scene,game?840:620)
}
export function pullBack(){
 scene='intro'
 move('intro',970)
}
export function releaseMac(){
 cancelAnimationFrame(animation)
 original.before(view)
}
zoom.onclick=()=>{
 if(room.classList.contains('shut'))return
 wide=!wide;mode()
 move(wide?'desk':scene,830)
 document.querySelector('#bay iframe')?.contentDocument?.querySelector('#game')?.focus()
}
window.addEventListener('resize',()=>{
 if(!room.open)return
 cancelAnimationFrame(animation)
 // Run after the exhibit's shared camera has resized.
 animation=requestAnimationFrame(()=>render(shot(wide?'desk':scene)))
})
