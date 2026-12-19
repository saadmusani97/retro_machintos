import {enablePlay} from './arcade.js'
import {alignLens} from './glass.js'
import {pose,resize,pressKey,toyAction,imprint,anchor,posterImage,saveSheet,finish,writing} from './machine.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const mobile=matchMedia('(max-aspect-ratio:10/11),(max-width:740px) and (orientation:portrait)')
const links=all('nav a'),pages=all('section')
let w,h,mob,step,target=0,p=0,chapter=-1,part=0,raf=0,dx=0,dy=0,tx=0,ty=0,zoom=0,time=performance.now(),audio,enabled=false
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,x)=>a+(b-a)*x
function smooth(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
function note(f,d=.2,t=0){
 if(!enabled)return
 let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+t
 o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.062,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+d+.01)
}
$('#audio').onclick=()=>{
 audio??=new AudioContext();audio.resume();enabled=!enabled
 $('#audio').setAttribute('aria-pressed',enabled);$('#audio span').textContent=enabled?'Sound on':'Sound off'
 if(enabled)[261.63,329.63,392,523.25].forEach((f,i)=>note(f,.7,.062*i))
}
const parts=[['9-inch CRT','A 512 × 342 monochrome display put text and pictures on the same screen.'],['Logic board','A Motorola 68000 processor ran at about 8 MHz, with 128 KB of memory.'],['3½-inch floppy drive','A removable 400 KB disk held the system software, applications, or your own files.']]
function select(i){
 part=i;$('#feature').innerHTML='<strong>'+parts[i][0]+'</strong>'+parts[i][1]
 all('[data-part]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));note(310+i*95);request()
}
all('[data-part]').forEach((b,i)=>b.onclick=()=>select(i))
function go(i){endTour();window.scrollTo({top:i*step,behavior:reduced.matches?'instant':'smooth'})}
all('header a').forEach(a=>a.onclick=e=>{e.preventDefault();go(Math.max(0,links.indexOf(a)))})
$('#scroll').onclick=()=>go((chapter+1)%5);$('.restart').onclick=()=>go(0)
const pad=$('#pad'),ctx=pad.getContext('2d')
let erasing=false,start
const historyStack=[]
function remember(){redoStack.length=0;$('#redo').disabled=true;
 if(historyStack.length===30)historyStack.shift()
 historyStack.push(ctx.getImageData(0,0,320,165));$('#undo').disabled=false
}
$('#undo').disabled=true
$('#undo').onclick=()=>{
 if(historyStack.length){redoStack.push(ctx.getImageData(0,0,320,165));ctx.putImageData(historyStack.pop(),0,0);$('#redo').disabled=false}
 $('#undo').disabled=!historyStack.length;note(295)
}
$('#invert').onclick=()=>{
 remember()
 const image=ctx.getImageData(0,0,320,165)
 for(let i=3;i<image.data.length;i+=4)image.data[i]=255-image.data[i]
 ctx.putImageData(image,0,0);note(590)
}
$('#save').onclick=()=>{
 const output=document.createElement('canvas');output.width=1280;output.height=660
 const buf=output.getContext('2d');buf.fillStyle='white';buf.fillRect(0,0,1280,660);buf.imageSmoothingEnabled=false;buf.drawImage(pad,0,0,1280,660)
 previewFile(output,"One-bit");note(698,.37)
}
const pix=$('#pixels'),brush=pix.getContext('2d')
const inks=['#d0361b','#11120f','#eaaa18','#128370','#10443d','#ed6315']
function pixels(z,x,y){
 brush.clearRect(0,0,w,h)
 if(reduced.matches||z<1.29||z>2.98)return
 const a=clamp((z-1.29)/.63),b=clamp((z-2.39)/.59)
 const t=z<2?a:b
 if(t===0||t===1)return
 const envelope=Math.sin(t*Math.PI)
 brush.globalAlpha=envelope
 for(let i=0;i<106;i++){
  const angle=i*2.4+.65*t,rad=(z<2?1-t:t)*(.15+.57*(i*157%103)/103)
  const unit=Math.max(2,Math.round(Math.min(w,h)/139))
  const u=Math.round(w*(x+Math.cos(angle)*rad)/unit)*unit,v=Math.round(h*(y+Math.sin(angle)*rad)/unit)*unit
  if((!mob&&u<w*.39)||(mob&&v<h*.4))continue
  brush.fillStyle=inks[i%6];const n=unit*(1+i%3)
  if(i%7===0){brush.fillRect(u-unit,v-n,unit*2,n*2);brush.fillRect(u-n,v-unit,n*2,unit*2)}
  else brush.fillRect(u,v,n,n)
 }
}
function tool(e){
 erasing=e;$('#pen').setAttribute('aria-pressed',!e);$('#erase').setAttribute('aria-pressed',e)
 note(e?330:440)
}
$('#pen').onclick=()=>tool(false);$('#erase').onclick=()=>tool(true)
$('#clear').onclick=()=>{remember();stampCount=0;ctx.clearRect(0,0,pad.width,pad.height);note(245)}
function point(e){
 let b=pad.getBoundingClientRect();return [Math.round((e.clientX-b.left)*320/b.width),Math.round((e.clientY-b.top)*165/b.height)]
}
function draw(e){
 if(!start)return
 const [x,y]=point(e),[a,b]=start,n=Math.max(1,Math.abs(x-a),Math.abs(y-b)),r=erasing?6:1
 for(let i=0;i<=n;i++)ctx[erasing?'clearRect':'fillRect'](Math.round(mix(a,x,i/n))-r,Math.round(mix(b,y,i/n))-r,r*2,r*2)
 start=[x,y]
}
pad.onpointerdown=e=>{remember();pad.setPointerCapture(e.pointerId);start=point(e);draw(e)}
pad.onpointermove=draw;pad.onlostpointercapture=()=>start=null
const touch=$('#touch'),hint=$('#hint')
let spin=0,angle=0,grab=null,blinkUntil=0,toy=0,showToy=0,printStart=-5000,toolX=0,toolY=0,aimX=0,aimY=0,mouseDance=-5000,printed=false
const toys=[
 ['Play a tune','Tap the keys or type on your keyboard. Switch on sound to hear the notes.'],
 ['Shuffle disks','Tap the disks to flip through System, MacPaint, and MacWrite.'],
 ['Make it dance','Move across the mat to steer the mouse. Tap to make it jump.']
]
const sparks=[]
function burst(x,y,color,shape='♪'){
 sparks.push({x,y,color,shape,t:performance.now()});request()
}
function showSparks(now){
 if(reduced.matches)return
 while(sparks.length&&now-sparks[0].t>912)sparks.shift()
 for(const f of sparks){
  const k=(now-f.t)/912
  brush.save();brush.globalAlpha=Math.max(0,1-k*k)
  brush.translate(f.x*w+Math.sin(6*k)*12,f.y*h-Math.sqrt(k)*.15*h)
  brush.rotate(.25*Math.sin(k*8));brush.font='bold '+Math.max(26,Math.min(w,h)*.06)+'px Mono';brush.fillStyle=f.color;brush.strokeStyle='#fcf1d6';brush.lineWidth=4;brush.strokeText(f.shape,0,0);brush.fillText(f.shape,0,0);brush.restore()
 }
}
function choose(i){
 toy=i
 all('[data-item]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $('#tip').textContent=toys[i][1];$('#demo').textContent=toys[i][0];touch.setAttribute('aria-label',toys[i][0])
 note([392,494,523][i]);request()
}
all('[data-item]').forEach((b,i)=>b.onclick=()=>choose(i))
function hit(k){
 if(!k)return
 note(k.pitch,.42);burst(k.x,k.y,inks[k.tone],k.tone%2?'♫':'♪')
}
function play(){
 toyAction(toy)
 if(toy===0){
  const melody=['A','D','G','H','G','D','S','A']
  melody.forEach((n,i)=>setTimeout(()=>{if(!touring&&chapter===2&&toy===0)hit(pressKey(0,0,n))},i*146))
 }else if(toy===1){note(260,.1);note(440,.143,.075)}
 else{
  mouseDance=performance.now();note(485,.18);note(690,.17,.092)
  burst(mob?.48:.72,mob?.67:.47,'#cf2813','♥')
 }
 request()
}
$('#demo').onclick=play
addEventListener('keydown',e=>{
 if(!$('#arcade').open&&!preview.open&&!touring&&!editing&&chapter===2&&toy===0&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.length===1&&e.key!==' '&&!e.repeat)hit(pressKey(0,0,e.key.toUpperCase()))
})
function move(e){
 const b=touch.getBoundingClientRect()
 aimX=clamp((e.clientX-b.left)/b.width)*2-1;aimY=clamp((e.clientY-b.top)/b.height)*2-1
 if(!grab)return
 if(chapter<2&&!reduced.matches)spin=grab.value+(e.clientX-grab.x)/b.width*5.9
 request()
}
touch.onpointerdown=e=>{
 touch.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY,value:spin};move(e)
 if(!touring&&chapter===2&&toy===0)hit(pressKey(e.clientX/w*2-1,1-e.clientY/h*2))
}
touch.onpointermove=move
function release(){grab=null;spin=0;request()}
touch.onpointerup=e=>{
 if(grab&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<8){
 if(chapter===2&&toy!==0)play()
 else if(chapter<2){
  blinkUntil=performance.now()+1600;note(665,.34);burst(e.clientX/w,e.clientY/h,'#d33317','♥')
 }
 }
 release()
}
touch.onpointercancel=release
touch.onkeydown=e=>{
 if(e.key!=='Enter'&&e.key!==' ')return
 e.preventDefault()
 if(chapter===2)play()
 else{spin=Math.PI*2;setTimeout(()=>{spin=0;angle=0},990);request()}
}
function proof(){
 const custom=hasInk()
 imprint(pad,custom,$('#signature').value.trim())
 $('#paperText').textContent=custom?'Your pixels on paper. Add a signature and save the print as a keepsake.':'On January 24, 1984, Macintosh said hello. Sign this print, or draw your own on the desktop.'
 printStart=touring?31430:performance.now()
 if(enabled&&(!touring||running))for(let j=0;j<12;j++){note(186+j%3*35,.083,j*.134);note(810,.034,j*.134+.082)}
 request()
}
$('#print').onclick=()=>go(4)
$('#back').onclick=()=>go(3)
$('#again').onclick=proof
choose(0)

// One-bit stamps and a print signature
const redoStack=[]
$('#redo').disabled=true
$('#redo').onclick=()=>{
 if(!redoStack.length)return
 historyStack.push(ctx.getImageData(0,0,320,165));ctx.putImageData(redoStack.pop(),0,0)
 $('#redo').disabled=!redoStack.length;$('#undo').disabled=false;note(487)
}
const sprites=[
 ['01100110','11111111','11111111','11111111','01111110','00111100','00011000'],
 ['1111111111','1000000001','1010000101','1010100101','1000100001','1001100001','1010000101','1001111001','1000000001','1111111111'],
 ['000010000','000010000','000111000','001111100','111111111','001111100','000111000','000010000','000010000'],
 ['0000000001','0000000111','0000011111','0001111010','0111101010','0011010110','0001111100','0001001100','0001000100']
]
let stampCount=0
all('[data-stamp]').forEach((b,i)=>{
 const tile=document.createElement('canvas'),a=sprites[i]
 tile.width=a[0].length;tile.height=a.length
 const g=tile.getContext('2d')
 a.forEach((row,j)=>[...row].forEach((f,k)=>{if(f==='1')g.fillRect(k,j,1,1)}))
 b.append(tile)
 b.onclick=()=>{
  remember()
  const [x,y]=[[160,82],[80,52],[247,108],[76,121],[245,41]][stampCount++%5]
  ctx.imageSmoothingEnabled=false;ctx.drawImage(tile,x-tile.width*3,y-tile.height*3,tile.width*6,tile.height*6)
  note([392,440,523,660][i],.19)
 }
})
$('#credit').onsubmit=e=>{e.preventDefault();$('#signature').blur();proof()}
$('#savePrint').onclick=()=>{imprint(pad,hasInk(),$('#signature').value.trim());previewFile(saveSheet(),"Macintosh-Print")}
function hasInk(){return ctx.getImageData(0,0,320,165).data.some((a,i)=>i%4===3&&a>0)}

// Fullscreen model studio. All edits are local to this visit.
const studio=$('#studio'),orbit=$('#orbit'),split=$('#split'),magnify=$('#zoom')
let editing=false,returnedFocus,auto=false,studioYaw=-.4,studioPitch=.25,studioDist=1,spread=0,hand=null
let camYaw=0,camPitch=0
function rotateAuto(on){
 auto=on;$('#auto').setAttribute('aria-pressed',auto)
 $('#auto').textContent=auto?'Stop spin':'Auto spin';request()
}
function resetPose(cutaway){
 studioYaw=cutaway?-1.02:-.384;studioPitch=cutaway?.315:.24
 split.value=cutaway?100:0;magnify.value=100
 rotateAuto(false);request()
}
function changeColor(i){
 finish(i)
 all('#colors button').forEach((btn,j)=>{
  btn.setAttribute('aria-pressed',j===i)
  if(i===j)$('#finish').textContent=btn.getAttribute('aria-label')+'.'
 })
 note(264*2**(i/5));request()
}
all('#colors button').forEach((btn,i)=>btn.onclick=()=>changeColor(i))
let lastFileURL
const preview=$('#preview')
function previewFile(canvas,name){
 const url=canvas.toDataURL('image/png')
 $('#exported').src=url
 $('#exported').alt=name.replaceAll('-',' ')
 $('#dimensions').textContent=canvas.width+' × '+canvas.height+' · PNG'
 $('#download').download=name+'.png';$('#download').href=url
 canvas.toBlob(blob=>{
  if(!blob)return
  if(lastFileURL)URL.revokeObjectURL(lastFileURL)
  lastFileURL=URL.createObjectURL(blob);$('#download').href=lastFileURL
 })
 preview.showModal()
}
$('#dismiss').onclick=()=>preview.close()
preview.onclick=e=>{if(e.target===preview)preview.close()}
function enter(cutaway){
 endTour()
 returnedFocus=document.activeElement
 editing=true;document.body.classList.add('studio')
 studio.hidden=false;document.body.style.overflow='hidden'
 for(const node of [ $('header'),...pages,$('footer'),touch])node.inert=true
 resetPose(cutaway);camYaw=studioYaw+.4;camPitch=studioPitch+.095;studioDist=.88;spread=cutaway?.72:0
 $('#exitStudio').focus({preventScroll:true});request()
}
function leave(){
 if(!editing)return
 editing=false;studio.hidden=true;document.body.classList.remove('studio');document.body.style.overflow=''
 for(const node of [$('header'),$('footer'),touch])node.inert=false
 returnedFocus.closest('section').inert=false;returnedFocus.focus({preventScroll:true});request()
}
$('#exitStudio').onclick=leave
$('#customize').onclick=()=>enter(false)
$('#inspect').onclick=()=>enter(true)
$('#auto').onclick=()=>rotateAuto(!auto)
$('#reset').onclick=()=>{resetPose(false);changeColor(0)}
$('#posterSave').onclick=()=>{
 rotateAuto(false);previewFile(posterImage(),'Macintosh-1984-Poster');note(784,.17);request()
}
split.oninput=()=>{
 if(+split.value>35&&Math.abs(Math.sin(studioYaw))<.57)studioYaw=-.98
 request()
}
magnify.oninput=request
orbit.onpointerdown=e=>{
 orbit.setPointerCapture(e.pointerId);rotateAuto(false)
 hand={x:e.clientX,y:e.clientY,rx:studioPitch,ry:studioYaw}
}
orbit.onpointermove=e=>{
 if(!hand)return
 studioYaw=hand.ry+(e.clientX-hand.x)*6.3/orbit.clientWidth
 studioPitch=Math.max(-.71,Math.min(1.15,hand.rx+(e.clientY-hand.y)*3/orbit.clientHeight))
 request()
}
orbit.onlostpointercapture=()=>hand=null
orbit.onwheel=e=>{e.preventDefault();magnify.value=+magnify.value-.089*e.deltaY;request()}
orbit.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault();rotateAuto(false)
 studioYaw+=e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0
 studioPitch=Math.min(1.15,Math.max(-.71,studioPitch+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0)))
 request()
}
function studioFrame(now,dt,speed,still){
 if(auto)studioYaw+=dt*.00046
 const a=still&&!auto?1:speed
 camYaw=mix(camYaw,studioYaw,a);camPitch=mix(camPitch,studioPitch,a);studioDist=mix(studioDist,+magnify.value/100,a);spread=mix(spread,+split.value/100,a)
 $('#field').style.opacity=1;$('#poster').style.setProperty('--bg','#18191b')
 border.clearRect(0,0,w,h);$('.backtype').style.opacity=0
 const scale=(mob?Math.min(1.07*w/h,.665):Math.min(.704*w/h,1.087))*studioDist*(1-.161*spread)
 pose({cx:mob?.5:.659,cy:mob?.344:.494,scale,rx:camPitch,ry:camYaw,rz:0,open:spread,zoom:1,part:1,screen:0,end:false,off:smooth(.01,.45,spread),
 extras:{now,toy:0,act:0,toyScale:0,printScale:0,toolX:0,toolY:0,still,fx:speed,boot:1}})
 if(!still||auto)request()
}

// A stoppable 36-second product tour. Scrolling always returns control.
const transport=$('#transport'),seek=$('#seek'),pause=$('#pause')
let oldDrawing=-1,touring=false,running=false,elapsed=0,oldTick=-1,cleanPad=null,originalToy=0,originalPart=0
function startTour(){
 oldDrawing=-1;touring=true;elapsed=0;oldTick=-1
 cleanPad=ctx.getImageData(0,0,320,165);originalToy=toy;originalPart=part
 document.body.classList.add('touring');transport.hidden=false;blinkUntil=0;printed=false
 setPlay(true);pause.focus({preventScroll:true})
}
function endTour(){
 if(!touring)return
 touring=running=false;document.body.classList.remove('touring');transport.hidden=true
 ctx.putImageData(cleanPad,0,0);choose(originalToy);select(originalPart);printed=false
 window.scrollTo({top:Math.round(p)*step,behavior:'instant'});target=Math.round(p)
 request()
}
function setPlay(v){
 running=v
 if(v&&elapsed>=36){elapsed=0;oldTick=-1;printed=false}
 pause.textContent=v?'Ⅱ':'▶';pause.setAttribute('aria-label',v?'Pause tour':'Resume tour');request()
}
$('#tour').onclick=startTour
$('#exitTour').onclick=endTour
pause.onclick=()=>setPlay(!running)
seek.oninput=()=>{elapsed=+seek.value;oldTick=-1;request()}
addEventListener('wheel',()=>{if(touring)endTour()},{passive:true})
addEventListener('touchstart',e=>{if(touring&&!transport.contains(e.target))endTour()},{passive:true})
addEventListener('keydown',e=>{
 if(preview.open)return
 if(e.key==='Escape'){if(editing)leave();else endTour()}
 if(touring&&e.key===' '&&e.target!==pause&&e.target!==$('#exitTour')){e.preventDefault();setPlay(!running)}
 if(editing&&e.key==='Tab'){
  const nodes=Array.from(studio.querySelectorAll('button,input,[tabindex]'))
  if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}
  if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
 }
})
function tourPosition(dt){
 if(running)elapsed=Math.min(36,elapsed+dt*.001)
 if(elapsed>=36)setPlay(false)
 const s=elapsed,tick=Math.floor(s*30)
 if(oldTick!==tick){
  oldTick=tick;seek.value=s
  $('#timer').textContent='0:'+String(Math.floor(s)).padStart(2,'0')
  const f=s<8?0:s<10?1:2,item=s<16?0:s<19?1:2
  if(part!==f)select(f)
  if(toy!==item)choose(item)



  if(s>24&&(s<29||oldDrawing!==1)){
   ctx.clearRect(0,0,320,165)
   const prog=oldDrawing=clamp((s-24.3)/3.74)
   ctx.save();ctx.translate(28,1);ctx.scale(1.2,1.2);ctx.lineWidth=4.5;ctx.lineCap='round';ctx.setLineDash([.001+1100*prog,3000])
   if(prog>0)ctx.stroke(new Path2D(writing))
   if(prog>.96)ctx.fillRect(213,108,6,6)
   ctx.restore()
  }
 }

 return smooth(3,6.4,s)+smooth(11.4,14,s)+smooth(21,24,s)+smooth(29,32,s)
}

// Screen-space print bands and animated drafting sheet.
const ribbon=$('#ribbon'),border=ribbon.getContext('2d')
const bandsPalette=['#cb321d','#ed671d','#f3ae16','#138676','#104744']
const colors=[[248,240,224],[22,28,29],[249,213,126],[195,222,211],[249,241,224]]
function art(z,open,act,print,focus,arrival,now){
 const i=Math.floor(z),r=z-i,l=smooth(.18,.82,r)
 const color=colors[i].map((c,j)=>Math.round(mix(c,colors[Math.min(4,i+1)][j],l)))
 const dark=z>.53&&z<1.46
 $('#field').style.opacity=1-open*.76
 $('#poster').style.setProperty('--bg','rgb('+color.join(',')+')')
 $('#poster').style.color=dark?'#fff9e9':'#151510'
 $('header').classList.toggle('night',dark)
 $('header').style.color=dark?'#fff9e9':'#151510'
 const c=border;c.clearRect(0,0,w,h)
 const band=mob?Math.min(w*.062,h*.033):Math.min(w*.0368,h*.071)
 const cx=(mob?.514:.696)*w
 const amount=1-Math.min(1,open*1.45)
 c.save();c.globalAlpha=amount*(1-focus*.965)
 if(mob){
  const y=h*(.551+.046*print)
  c.beginPath();c.rect(0,y-w*.045,w,h);c.clip()
 }
 const fromX=cx-band*(mob?.4:1.94)+print*band*1.2
 const radius=mob?Math.max(w*.201,band*3):Math.max(w*.164,band*3)
 const top=mob?h*.64:Math.max(h*.382,Math.min(h*.416,112+band*2.5))
 const startY=top+radius

 c.translate(cx,h*.56);c.rotate(-act*.55+print*.18+.16*Math.sin(z*Math.PI));c.translate(-cx,-h*.56)
 if(arrival<1){
  c.setLineDash([Math.max(.1,arrival*(h+w*.65)),h+w*2])
 }
 for(let k=0;k<5;k++){
  const rr=radius-(k-2)*band
  const x=fromX+(k-2)*band
  const line=new Path2D()
  line.moveTo(x+(act*3.6-print*1.2)*band,h*1.36)
  line.bezierCurveTo(x,h*.88,x,startY+band*.48,x,startY)
  line.bezierCurveTo(x,startY-rr*.552285,x+.447715*rr,startY-rr,fromX+radius,startY-rr)
  line.lineTo(w*1.51,startY-rr)
  c.lineWidth=band+1;c.strokeStyle=bandsPalette[k];c.stroke(line)
 }
 c.restore()
 if(open>.001){
  c.save();c.globalAlpha=open*.114;c.strokeStyle='#adc7c4';c.lineWidth=.8
  const u=Math.max(32,Math.round(w/36))
  c.beginPath()
  for(let a=0;a<w;a+=u){c.moveTo(a,0);c.lineTo(a,h)}
  for(let a=0;a<h;a+=u){c.moveTo(0,a);c.lineTo(w,a)}
  c.stroke();c.translate(w*(mob?.5:.733),h*(mob?.69:.53))
  const rad=mob?Math.min(w*.42,h*.19):Math.min(w*.212,h*.36)
  c.globalAlpha=open*.32;c.setLineDash([4,6]);c.beginPath();c.arc(0,0,rad,0,6.29);c.stroke()
  c.setLineDash([]);c.beginPath()
  for(let a=0;a<120;a++){c.rotate(Math.PI/60);c.moveTo(rad+5,0);c.lineTo(rad+(a%10?8:15),0)}
  c.stroke();c.restore()
 }
}

function request(){if(!raf)raf=requestAnimationFrame(frame)}
function read(){if(editing||touring)return;target=Math.min(4,Math.max(0,scrollY/step));request()}
function layout(){
 w=innerWidth;h=innerHeight;pix.width=w;pix.height=h;const d=Math.min(devicePixelRatio,2);ribbon.width=w*d;ribbon.height=h*d;border.setTransform(d,0,0,d,0,0);mob=mobile.matches;chapter=-1;step=Math.max(1,$('#overview').offsetHeight);resize(w,h);read()
}
function frame(now){
 raf=0
 if($('#arcade').open)return
 const dt=Math.max(0,Math.min(68,now-time));time=now
 const speed=1-Math.exp(-dt/86),still=reduced.matches
 if(editing){studioFrame(now,dt,speed,still);return}
 if(touring){target=p=tourPosition(dt);now=elapsed*1000}
 p=mix(p,target,still?1:speed);if(Math.abs(p-target)<.0003)p=target
 dx=mix(dx,tx,speed*.73);dy=mix(dy,ty,speed*.73);zoom=mix(zoom,part,speed)
 const cur=Math.round(p),z=still?cur:touring?p:Math.floor(p)+smooth(p<1?.025:.17,.85,p%1)
 if(chapter!==cur){
 chapter=cur;$('#poster').dataset.page=cur;links.forEach((a,i)=>{a.classList.toggle('active',i===cur);if(i===cur)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 alignLens()
 note([262,330,392,494,523][cur],.34)
 if(cur!==4)printed=false
 if(cur===2&&!touring)toyAction(0)
 release()
 $('#scroll b').textContent=[mob?'Scroll':'Scroll to explore','Playroom','Desktop','Next scene','Back to top'][cur]
 $('#scroll svg').style.transform=cur===4?'rotate(180deg)':''
 }
 // Hold each product in a fixed pose. Change objects only under a fully faded canvas.
 const shot=touring?(elapsed<12.7?0:elapsed<16?1:elapsed<19?2:elapsed<22.5?3:elapsed<30.5?4:5):0
 const cut=touring&&!still?Math.min(...[12.7,16,19,22.5,30.5].map(t=>smooth(.035,.34,Math.abs(elapsed-t)))):1
 $('#view').style.opacity=cut
 if(touring){dx=dy=angle=spin=0;zoom=smooth(7.7,8.3,elapsed)+smooth(9.7,10.3,elapsed)}
 const open=smooth(.28,.94,z)*(1-smooth(1.14,1.69,z))
 const off=smooth(.034,.66,z)
 const focus=smooth(2.48,2.91,z)*(1-smooth(3.09,3.49,z))
 const desk=z>=2.91&&z<=3.09
 const wave=still?0:Math.sin(z*Math.PI)*(1-focus)
 const arrival=still?1:smooth(0,1390,now)
 const act=smooth(1.22,1.93,z)*(1-smooth(2.12,2.78,z))
 const print=smooth(3.18,3.96,z)
 if(!printed&&z>=(touring?3.5:3.72)){proof();printed=true}
 const mac=(1-smooth(1.09,1.74,z)+smooth(2.27,2.91,z))*(1-smooth(3.09,3.74,z))
 pages.forEach((el,i)=>{
  const d=z-i,opacity=1-smooth(.085,.45,Math.abs(d))
  el.style.opacity=opacity;el.inert=touring||opacity<.66;el.style.pointerEvents=touring||opacity<.66?'none':'auto'
  el.style.translate='0 '+(-d*(mob?6:14))+'vh'
  el.style.rotate=(-d*1.2)+'deg'
 })
 $('aside').style.opacity=1-smooth(.04,.45,z)
 hint.style.opacity=1-smooth(.01,.28,z)
 hint.style.display=still?'none':'flex'
 touch.style.display=(z<.24||Math.abs(z-1)<.19||Math.abs(z-2)<.21)?'block':'none'
 touch.dataset.mode=chapter===2?'toy':'spin'
 touch.setAttribute('aria-label',chapter===2?toys[toy][0]:'Spin the Macintosh')
 art(z,open,act,print,focus,arrival,now)
 const ratio=w/h,hero=mob?Math.min(1.139*ratio,.538):Math.min(.573*ratio,.978)
 const inside=mob?Math.min(.915*ratio,.46):Math.min(.465*ratio,.804)
 const scale=mix(mix(hero,inside,smooth(.02,.82,z)),mob?Math.min(2.75*ratio,h<710?1.13:1.3):Math.min(1.33*ratio,2.7),smooth(2.54,2.9,z)*(1-smooth(3.09,3.52,z)))
 const separation=Math.sin(Math.PI*act)*(z<2?1:-1)
 const size=scale*(1+.04*wave)*mac*(.88+.12*arrival)
 const cx=mob?.505:(.73+.004*open-.011*focus)
 const cy=mob?.708-.005*smooth(.18,.9,z):.509+.014*open
 const py=cy+size*.0645*focus
 const float=still||touring?0:(1-focus)*.004*Math.sin(now/1220)
 angle=mix(angle,spin,still?1:1-Math.exp(-dt/(grab?59:170)))
 showToy=touring?toy:mix(showToy,toy,still?1:1-Math.exp(-dt/111))
 toolX=mix(toolX,aimX,speed*.68);toolY=mix(toolY,aimY,speed*.68)
 const dance=still?0:Math.max(0,1-(now-mouseDance)/2100)
 const rx=mix(.234,.264+.162*(1-Math.abs(zoom-1)),open)*(1-focus)+(still?0:dy*.057)*(1-focus)
 const ry=mix(-.376,-1.032+.148*zoom,open)*(1-focus)+(still?0:dx*.142)*(1-focus)
 const fly=still||touring?0:Math.PI*2*(smooth(.045,.827,z)+.65*smooth(1.11,1.61,z)+.35*smooth(2.39,2.91,z)+.55*smooth(3.1,3.61,z))
 const rz=still?0:wave*.105+Math.sin(z*Math.PI*2)*.045*(1-focus)
 const feed=still?1:smooth(0,1850,now-(touring?31430:printStart))
 const extras={locked:touring,now,clock:performance.now(),boot:still?1:smooth(370,2160,now),separation,toy:showToy,act,still,fx:still?1:speed*.63,
   toyScale:act*(mob?Math.min(1.79*ratio,.816):Math.min(.817*ratio,1.42)),
   toolX:still?0:mix(toolX,Math.sin(now/137),dance),toolY:still?0:mix(toolY,Math.cos(now/92),dance),
   printScale:print*(mob?Math.min(1.458*ratio,.775):Math.min(.717*ratio,1.23)),feed,phase:1-print}
 const framePose={cx,cy:py+float+.145*separation-.136*Math.sin(print*Math.PI),scale:size,rx,ry:ry+fly+(still?0:angle)+.935*(1-arrival),rz,open,part,zoom,screen:desk?1:0,end:now<blinkUntil,off,extras}
 if(touring){
  extras.toolX=extras.toolY=extras.separation=0
  extras.toyScale=0;extras.printScale=0
  framePose.cy=cy;framePose.rz=0
  if(shot===0){
   if(z>1){framePose.scale=inside;framePose.ry=-.736;framePose.rx=.264;framePose.open=1;framePose.cx=mob?.505:.734;framePose.cy=mob?.703:.523}
  }else if(shot===4){
   framePose.cy=py;framePose.rx=0;framePose.ry=0
  }else{
   framePose.scale=0;framePose.cx=mob?.505:.73;framePose.cy=mob?.703:.509
   if(shot===5){
    extras.phase=0;extras.printScale=mob?Math.min(1.458*ratio,.775):Math.min(.717*ratio,1.23)
   }else{
    extras.act=1;extras.toy=shot-1
    extras.toyScale=mob?Math.min(1.79*ratio,.816):Math.min(.817*ratio,1.42)
   }
  }
 }
 pose(framePose)
 const pin=$('.partsPin')
 pin.style.opacity=(1-smooth(.065,.29,Math.abs(z-1)))*(1-smooth(.03,.47,Math.abs(angle)))
 if(Math.abs(z-1)<.3){
 const [sx,sy]=anchor(part)
 pin.style.left=sx*100+'%';pin.style.top=sy*100+'%'
 pin.classList.toggle('left',sx>.78)
 pin.querySelector('span').textContent=['9″ CRT','128 KB','400 KB'][part]
 }
 pixels(z-1,cx,cy)
 showSparks(performance.now())
 $('.barcode').style.opacity=1-smooth(.04,.44,z)
 const desktop=$('#drawing')
 Object.assign(desktop.style,{display:desk?'block':'none',left:cx*100+'%',top:cy*100+'%',width:size*h*.281+'px',height:size*h*.211+'px',fontSize:size*h*.011+'px'})
 if((touring&&running)||(!touring&&!still&&!desk)||now<blinkUntil+65||p!==target||Math.abs(zoom-part)>.001||Math.abs(showToy-toy)>.001)request()
}
addEventListener('resize',layout)
addEventListener('scroll',read,{passive:true})
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/w-.5;ty=e.clientY/h-.5}})
reduced.onchange=request
layout();select(0)

enablePlay({before:endTour,after:layout,sound:note})
