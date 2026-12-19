// Each cartridge runs in its own document. Discarding the frame frees the core.
const {game,title,pack}=parent.arcadeSession
function signal(event,detail){parent.postMessage({event,detail},'*')}
class Player extends EmulatorJS{
 checkForUpdates(){}
 getCores(){return {n64:['mupen64plus_next']}}
 initControlVars(){
  super.initControlVars()
  const keys={0:'x',1:'c',4:'w',5:'s',6:'a',7:'d',12:'z',16:'right arrow',17:'left arrow',18:'down arrow',19:'up arrow'}
  for(const [i,value] of Object.entries(keys))this.defaultControllers[0][i].value=value
 }
 startGameError(message){signal('failed',message)}
 downloadFile(path,progress,absolute,options){
  if(!pack)return super.downloadFile(path,progress,absolute,options)
  const base64=pack[path]
  if(!base64)return Promise.resolve(-1)
  let data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  if(path.endsWith('.js'))data=new TextDecoder().decode(data)
  else if(path.endsWith('.json'))data=JSON.parse(new TextDecoder().decode(data))
  else data=data.buffer
  return Promise.resolve({headers:{},data})
 }
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.fullscreenElement)signal('eject')
})
window.addEventListener('error',e=>signal('failed',e.message))
window.EJS_emulator=new Player('#game',{
 system:'mupen64plus_next',gameName:title,gameUrl:pack?game+'.z64':'arcade/'+game+'.z64',
 dataPath:'arcade/',disableDatabases:true,threads:false,startOnLoad:true,
 volume:.35,color:'#e6532a',buttonOpts:{cheat:false,screenRecord:false,exitEmulation:false,netplay:false}
})
EJS_emulator.touch=matchMedia('(pointer:coarse)').matches
EJS_emulator.on('start',()=>signal('ready'))
if(game==='doom'){
 const style=document.createElement('style')
 style.textContent='#game canvas {filter:brightness(1.23)}'
 document.head.append(style)
}
