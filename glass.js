// Only the bevel bends light. Keep labels outside the filter so they stay sharp.
const ns='http://www.w3.org/2000/svg'
function svg(parent,tag,attrs){
 const el=document.createElementNS(ns,tag)
 for(const [key,val] of Object.entries(attrs)) el.setAttribute(key,val)
 parent.append(el)
 return el
}
const library=svg(document.body,'svg',{width:0,height:0,'aria-hidden':true,style:'position:fixed;pointer-events:none'})
const defs=svg(library,'defs',{})
const chrome=!!window.chrome && CSS.supports('backdrop-filter','url(#lens)')
const nav=document.querySelector('nav')
const lens=document.createElement('span')
lens.setAttribute('aria-hidden','true')
lens.className='lens'
nav.prepend(lens)
export function alignLens(){
 const current=nav.querySelector('.active')||nav.querySelector('a')
 lens.style.width=current.offsetWidth+'px'
 lens.style.transform='translateX('+current.offsetLeft+'px)'
}
// Generate a displacement texture for each pill shape. A beveled capsule has
// circular end caps and a flat center with a shallow cylindrical rim.
function bevel(el,w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 const map=ctx.createImageData(w,h),light=ctx.createImageData(w,h)
 const radius=h/2,depth=Math.min(12,radius*.52)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=x+.5-Math.min(w-radius,Math.max(radius,x+.5)),dy=y+.5-radius
  const r=Math.hypot(dx,dy)||.001, nx=dx/r,ny=dy/r
  const u=Math.min(1,Math.max(0,(radius-r)/depth))
  const slope=(1-u)**2
  const j=(x+y*w)*4
  map.data.set([128-126*nx*slope,128-126*ny*slope,128,255],j)
  if(u>=1)continue
  // Soft spectral reflection around the curved edge, also used on WebKit.
  const a=nx*.62+ny*.78
  const k=(x/w+.19*nx*slope+.06*ny)*11
  const band=Math.sin(k)
  light.data.set([245+band*52,222+Math.cos(k)*28,222-band*62,
   (40+110*a*a)*slope+Math.exp(-((u-.35)**2)*32)*55*Math.max(0,a)],j)
 }
 ctx.putImageData(light,0,0)
 el.style.setProperty('--rim','url('+canvas.toDataURL()+')')
 if(!chrome)return
 ctx.putImageData(map,0,0)
 const id=el.dataset.optics
 document.getElementById(id)?.remove()
 const f=svg(defs,'filter',{id,x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'})
 svg(f,'feImage',{href:canvas.toDataURL(),width:'100%',height:'100%',preserveAspectRatio:'none',result:'field'})
 svg(f,'feDisplacementMap',{in:'SourceGraphic',in2:'field',scale:depth*2,xChannelSelector:'R',yChannelSelector:'G'})
 el.style.setProperty('--bend','url(#'+id+')')
}
const watch=new ResizeObserver(entries=>{
 for(const {target} of entries){
  const w=target.offsetWidth,h=target.offsetHeight
  if(w&&h)bevel(target,w,h)
 }
 alignLens()
})
const motion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
document.querySelectorAll('nav,#audio,#transport,#tour,#customize,#scroll span,.choices button,#poses button,#posterSave,#exitStudio,#inspect,#demo,#credit button,#download,#dismiss').forEach((el,i)=>{
 el.classList.add('glass')
 if(el.matches('nav,#audio,#transport,#tour,#customize,#posterSave,#inspect,#demo')){
  el.dataset.optics='optics-'+i
  watch.observe(el)
 }
 el.addEventListener('pointermove',e=>{
  if(!motion.matches)return
  const rect=el.getBoundingClientRect()
  el.style.setProperty('--shine',(e.clientX-rect.left)/rect.width*100+'%')
 })
 el.addEventListener('pointerleave',()=>el.style.removeProperty('--shine'))
})
document.fonts.ready.then(alignLens)
window.addEventListener('resize',alignLens)
