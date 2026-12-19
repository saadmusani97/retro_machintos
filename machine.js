import * as T from './three.js'
import {RoundedBoxGeometry} from './round.js'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),alpha:true,antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,5,-5,.01,110)
camera.position.z=55
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const rig=group(scene),body=group(rig),face=group(body),rear=group(body),glass=group(body),drive=group(body),board=group(body),keys=group(rig,0,-2.43,3.45),mouse=group(rig,3.11,-2.48,3.37),wires=group(rig)
const mat=(c,r=.72)=>new T.MeshStandardMaterial({color:c,roughness:r})
const flat=c=>new T.MeshBasicMaterial({color:c})
const caseMat=mat(0xdacdb3),light=mat(0xe4d8c0),shade=mat(0xae9f83),base=mat(0xb1a48b),slot=mat(0x332f27),black=mat(0x151510),seam=mat(0x756952),rubber=mat(0x34312b),green=mat(0x20564b),metal=mat(0xafa999,.38)
const geometries={}
function add(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o}
function box(g,m,w,h,d,x,y,z,r=0){
 const sig=[w,h,d,r].join('/')
 return add(g,geometries[sig]??=r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function plane(g,m,w,h,x,y,z){return add(g,new T.PlaneGeometry(w,h),m,x,y,z)}
function texture(w,h,fn){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function decal(map){return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})}
const shadow=decal(texture(256,256,c=>{let grad=c.createRadialGradient(128,128,0,128,128,127);grad.addColorStop(0,'#36220ab0');grad.addColorStop(.51,'#301e0a60');grad.addColorStop(1,'#2e1a0800');c.fillStyle=grad;c.fillRect(0,0,256,256)}))
function floor(g,x,y,z,w,h,opacity){const m=shadow.clone();m.opacity=opacity;const o=plane(g,m,w,h,x,y,z);o.rotation.x=-Math.PI/2;return o}
const ground=group(rig)
floor(ground,.32,-2.655,.09,7.4,6.3,.69);floor(ground,.14,-2.645,1.2,5.35,3.7,.96)
floor(keys,.09,-.21,.07,7,2.87,.73);floor(keys,.04,-.205,.21,6.1,1.78,1)
floor(mouse,.09,-.162,.01,1.57,1.85,.97)
box(rear,base,3.51,.33,3.38,0,-2.468,-.04,.075)
box(rear,seam,3.58,.088,3.43,0,-2.308,-.02,.032)
// Tapered injection-moulded housing
const shell=box(rear,caseMat,3.71,4.74,3.31,0,.08,-.295,.135)
const pos=shell.geometry.attributes.position
for(let i=0;i<pos.count;i++){
 const f=1-.073*(1-(pos.getZ(i)+1.655)/3.31)
 pos.setX(i,pos.getX(i)*f);pos.setY(i,pos.getY(i)*f)
}
shell.geometry.computeVertexNormals()
box(rear,seam,3.67,4.69,.065,0,.08,1.371,.032)
box(face,light,3.72,4.75,.53,0,.08,1.65,.108)
box(face,shade,3.5,.255,.28,0,-2.414,1.593,.036)
for(let side of [-1,1]){
 for(let i=0;i<24;i++){
  let z=.925-i*.078
  let x=side*(1.855-.041*(1.36-z))
  box(rear,slot,.014,.337,.035,x,-1.91+.003*i,z,.006).rotation.y=-side*.041
  box(rear,slot,.035,.013,.53,side*(.44+i*.049),2.348,-1.19,.005).rotation.x=-.053
 }
 for(let i=0;i<9;i++)box(rear,slot,.038,.27,.024,side*(.72+i*.094),1.71,-1.96,.009)
}
box(rear,shade,1.88,.29,.9,0,2.285,-.25,.12)
box(rear,slot,1.68,.24,.69,0,2.303,-.25,.098)
box(rear,light,1.89,.107,.362,0,2.404,.074,.05)
box(rear,shade,2.52,1.22,.036,0,.4,-1.956,.018)
box(rear,light,2.42,1.12,.033,0,.4,-1.98,.015)
const label=texture(512,220,c=>{c.fillStyle='#403d34';c.font='bold 53px serif';c.fillText('Macintosh',22,61);c.fillRect(24,76,460,3);c.font='23px monospace';c.fillText('Apple Computer, Inc.',24,116);c.fillText('Model M0001',24,153);for(let i=0;i<77;i++)c.fillRect(24+i*4,170,i%3+1,30)})
plane(rear,decal(label),2.37,1.06,0,.4,-2).rotation.y=Math.PI
box(rear,shade,3.09,.71,.04,0,-1.55,-1.97,.019)
for(let i=0;i<6;i++){box(rear,black,.36,.22,.06,-1.21+i*.49,-1.55,-2,.03);box(rear,metal,.29,.16,.06,-1.21+i*.49,-1.55,-2.015,.027)}
// Recessed CRT with nested rounded contours
function rim(parent,w,h,r,z,wi,hi,ri,zi,colors){
 const data=[],cols=[]
 function corner(j,w,h,r){
  const q=Math.floor(j/16)%4,a=(q+j%16/15)*Math.PI/2
  return [(q===1||q===2?-1:1)*(w/2-r)+r*Math.cos(a),(q>1?-1:1)*(h/2-r)+r*Math.sin(a)]
 }
 for(let i=0;i<64;i++){
 const a=corner(i,w,h,r),b=corner(i+1,w,h,r),c=corner(i+1,wi,hi,ri),d=corner(i,wi,hi,ri)
 data.push(...a,z,...b,z,...c,zi,...a,z,...c,zi,...d,zi)
 let k=colors[Math.floor(i/16)]
 for(let j=0;j<6;j++)cols.push(...new T.Color(k).toArray())
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 return add(parent,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,.645,0)
}
rim(face,3.256,2.595,.139,1.917,3.19,2.53,.123,1.935,[0xb7a991,0xdacdb0,0xe6d8be,0xb7a88d])
rim(face,3.19,2.53,.123,1.936,2.927,2.25,.165,1.974,[0x8f8069,0xac9d82,0xe5d7be,0x978971])
rim(face,2.927,2.25,.165,1.975,2.86,2.178,.197,1.988,[0x3d382b,0x574f42,0xa8977d,0x554c40])
box(glass,black,2.89,2.207,.159,0,.645,1.943,.079)
const hello='M 3 110 C 31 109 73 27 59 20 C 46 13 26 76 19 113 C 32 88 47 70 54 75 C 61 81 40 110 55 111 C 66 112 91 96 93 80 C 95 65 71 77 70 97 C 68 123 103 112 127 66 C 145 33 141 14 132 20 C 118 28 89 109 112 111 C 140 115 190 17 170 18 C 157 18 129 110 149 111 C 164 111 180 72 195 76 C 211 83 187 122 174 109 C 164 100 183 71 194 76 C 181 95 204 96 217 83'
function screenArt(smile){return texture(1024,784,(c,w,h)=>{
 let g=c.createRadialGradient(455,310,10,480,388,594)
 g.addColorStop(0,'#29332e');g.addColorStop(.82,'#151e1b');g.addColorStop(1,'#070c0b');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.save();c.strokeStyle=c.fillStyle='#fcf7de';c.lineCap='round';c.lineJoin='round';c.shadowBlur=12;c.shadowColor='#e5ffd077'
 if(!smile){c.translate(186,180);c.scale(2.92,2.92);c.lineWidth=5.4;c.stroke(new Path2D(hello));c.beginPath();c.arc(215,110,3.9,0,7);c.fill()}
 else{c.translate(340,226);c.scale(17,17);for(let [x,y,a,b] of [[0,0,20,1],[0,19,20,1],[0,0,1,20],[19,0,1,20],[6,5,1,4],[13,5,1,4],[9,7,1,5],[8,11,2,1],[5,13,1,1],[14,13,1,1],[6,14,8,1]])c.fillRect(x,y,a,b)}
 c.restore()
 for(let i=0;i<h;i+=4){c.fillStyle='#0002';c.fillRect(0,i,w,1)}
 g=c.createLinearGradient(0,0,760,538);g.addColorStop(0,'#fff7d83b');g.addColorStop(.45,'#fff8e20b');g.addColorStop(.46,'#fff8e200');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,w,h)
})}
const happy=screenArt(true)
const crt=new T.PlaneGeometry(2.85,2.17,52,44),v=crt.attributes.position
for(let i=0;i<v.count;i++){
 const x=v.getX(i)/1.425,y=v.getY(i)/1.085
 v.setXYZ(i,1.425*x*(1-.038*y**4),1.085*y*(1-.059*x**4),.086*(1-x*x)*(1-y*y))
}
const shine=decal(texture(256,256,c=>{
 const g=c.createLinearGradient(0,0,247,82)
 g.addColorStop(0,'#fff0');g.addColorStop(.48,'#fff7dd42');g.addColorStop(.51,'#fff8df19');g.addColorStop(1,'#fff0')
 c.fillStyle=g;c.fillRect(0,0,256,256)
}))
const sheen=add(glass,crt,shine,0,.645,2.033)
const monitor=add(glass,crt,new T.MeshBasicMaterial({map:happy}),0,.645,2.03)
box(face,shade,1.62,.17,.021,.725,-1.341,1.922,.01)
box(face,slot,1.47,.079,.03,.752,-1.342,1.929,.014)
box(face,black,1.405,.055,.019,.764,-1.337,1.94,.009)
box(face,black,.436,.116,.029,1.279,-1.355,1.94,.014)
box(face,seam,.034,.034,.02,1.49,-1.517,1.923,.01)
box(face,shade,.334,.366,.023,-1.373,-1.421,1.924,.011)
box(face,caseMat,.302,.339,.022,-1.373,-1.418,1.941,.011)
const logo=texture(200,236,c=>{
 c.scale(2,2);c.clip(new Path2D('M73 1C74 14 62 27 50 27C49 16 60 2 73 1M96 40C78 51 79 75 100 84C96 96 85 116 74 116C65 116 62 111 51 111C39 111 37 116 28 116C16 116 0 85 0 62C0 42 13 28 29 28C39 28 46 34 51 34C57 34 65 27 76 28C85 28 92 33 96 40'))
 ;['#599945','#efbb0b','#e77a12','#d7362c','#894882','#268fac'].forEach((x,i)=>{c.fillStyle=x;c.fillRect(0,i?29+14.7*i:0,100,i?15:44)})
})
plane(face,decal(logo),.223,.267,-1.373,-1.414,1.955)
// Logic board, chips, drive enclosure and removable disk
box(board,green,3.29,.075,2.93,0,-1.979,-.11,.025)
for(let i=0;i<8;i++)for(let j=0;j<3;j++){
 const x=-1.37+i*.387,z=-1.14+j*.581
 box(board,black,.236,.132,.435,x,-1.86,z,.024)
 box(board,metal,.14,.006,.04,x,-1.79,z)
 for(let k=-1;k<=1;k+=2)box(board,metal,.037,.083,.35,x+k*.128,-1.916,z)
}
box(drive,metal,2.44,.574,2.39,.373,-1.321,.163,.07)
box(drive,black,1.86,.155,.086,.544,-1.33,1.347,.026)
for(let i=0;i<9;i++)box(drive,slot,.06,.012,.86,-.654+.14*i,-1.03,.127)
const disk=group(drive,.55,-1.326,.861)
box(disk,rubber,1.58,.065,1.68,0,0,0,.025)
box(disk,metal,.83,.019,.516,0,.038,-.537)
box(disk,black,.192,.022,.431,.211,.04,-.527)
box(disk,light,1.32,.01,.819,0,.039,.41)
for(let i=0;i<4;i++)box(disk,i===3?mat(0xc63016):seam,1.32,.006,i===3?.123:.014,0,.049,.16+i*.186)
// Keyboard
box(keys,base,4.865,.18,1.891,0,-.102,0,.072)
box(keys,seam,4.84,.034,1.875,0,-.018,0,.015)
const deck=group(keys);deck.rotation.x=.098
box(deck,caseMat,4.89,.245,1.933,0,.061,0,.098)
box(deck,shade,4.56,.047,1.588,0,.176,-.027,.023)
box(deck,slot,4.482,.043,1.533,0,.196,-.027,.018)
const lines=[['~','1','2','3','4','5','6','7','8','9','0','-','=','Back'],['Tab','Q','W','E','R','T','Y','U','I','O','P','[',']','\\'],['Caps','A','S','D','F','G','H','J','K','L',';',"'",'Return'],['Shift','Z','X','C','V','B','N','M',',','.','/','Shift'],['Option','⌘',' ','⌘','Option']]
const labels=texture(2048,768,c=>{
 c.textBaseline='middle';c.textAlign='center';c.fillStyle='#282521'
 lines.forEach((row,j)=>{
 const widths=row.map(s=>s===' '?8.35:s==='⌘'?1.4:s.length>1?(s==='Shift'?2.47:s==='Tab'?1.51:1.84):1)
 const u=4.398/widths.reduce((a,b)=>a+b)
 let left=-2.199
 row.forEach((s,i)=>{
 const width=u*widths[i],x=left+width/2,z=j*.297-.62
 box(deck,base,width-.014,.117,.284,x,.275,z,.03)
 box(deck,caseMat,width-.044,.102,.253,x,.339,z,.032)
 box(deck,light,width-.079,.028,.216,x,.386,z,.014)
 c.font='bold '+(s.length>1?33:53)+'px Arial';c.fillText(s,1024+x/4.4*2048,384+z/1.65*768)
 left+=width
 })
 })
})
plane(deck,decal(labels),4.4,1.65,0,.402,0).rotation.x=-Math.PI/2
mouse.rotation.y=-.078
box(mouse,base,.956,.174,1.45,0,-.061,0,.069)
box(mouse,seam,.947,.05,1.44,0,.034,0,.022)
box(mouse,light,.953,.272,1.449,0,.147,0,.101)
box(mouse,slot,.795,.059,.473,0,.266,-.358,.029)
box(mouse,shade,.745,.104,.421,0,.306,-.353,.047)
function cord(points,r,m){add(wires,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),70,r,9,false),m,0,0,0)}
cord([[3.375,-2.4,2.94],[3.28,-2.51,1.77],[3.81,-2.55,.39],[3.48,-2.57,-1.1],[2.12,-2.43,-2.34],[1,-1.6,-2.1]],.045,rubber)
cord([[-1.79,-2.36,2.76],[-2.26,-2.46,2.24],[-2.3,-2.44,1.85],[-1.34,-2.35,1.69]],.042,base)
scene.add(new T.HemisphereLight(0xfff9ec,0xd6c6b5,1.67))
function lamp(x,y,z,i,c){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
lamp(-5,7,4,2.06,0xfff7e8);lamp(1,4,-4,.94,0xfff9ed);lamp(-4,1,4,.36,0xf0f5ff)
const inks=['#ca3219','#ee6714','#f3b11d','#178574','#12443d']
// A cutaway CRT and electronics
const copper=mat(0xb75c2b,.38),red=mat(0xd53a22),cyan=mat(0x17726e),yellow=mat(0xf7ae16),chrome=mat(0xccc9bc,.34)
function cyl(g,m,r,hh,x,y,z,r2=r){
 return add(g,new T.CylinderGeometry(r,r2,hh,36),m,x,y,z)
}
function tube(g,m,r,l,x,y,z,r2=r){
 const o=cyl(g,m,r,l,x,y,z,r2);o.rotation.x=Math.PI/2;return o
}
const cut=group(face)
tube(cut,slot,1.09,1.32,0,.65,.91,.293).scale.z=.86
tube(cut,metal,1.09,.09,0,.65,1.535).scale.z=.86
tube(cut,black,.209,1.19,0,.65,-.15)
for(let j=0;j<11;j++)tube(cut,j%3?copper:metal,.34-j*.007,.052,0,.65,.31-j*.062)
tube(cut,metal,.252,.215,0,.65,-.69)
tube(cut,green,.32,.074,0,.65,-.842)
box(rear,slot,3.41,4.37,.07,0,.08,1.356,.035)
box(rear,seam,3.13,4,.084,0,.08,1.35,.03)
for(let s of [-1,1])for(let t of [-1,1]){
 tube(rear,metal,.078,.08,s*1.661,.08+t*2.121,1.38)
 box(rear,slot,.109,.018,.012,s*1.661,.08+t*2.121,1.423)
}
const traces=texture(1024,1024,c=>{
 c.fillStyle='#12584c';c.fillRect(0,0,1024,1024)
 for(let j=0;j<120;j++){
  c.beginPath();c.lineWidth=2;c.strokeStyle=j%8?'#77a572':'#dfb865'
  const a=j*8,b=60+(j*17)%740;c.moveTo(a,0);c.lineTo(a,b);c.lineTo(a+80,b+80);c.lineTo(a+80,1024);c.stroke()
 }
 c.fillStyle='#eee8d6';c.font='bold 28px monospace';c.fillText('APPLE COMPUTER   •   128K',36,999)
})
plane(board,new T.MeshBasicMaterial({map:traces}),3.23,2.9,0,-1.937,-.11).rotation.x=-Math.PI/2
for(let i=0;i<9;i++){
 const x=-1.42+i*.19
 cyl(board,i%3?cyan:red,.073,.231,x,-1.816,.93);cyl(board,chrome,.061,.014,x,-1.697,.93)
}
box(board,slot,1.23,.16,.474,.84,-1.851,.931,.042)
const cpu=texture(512,150,c=>{c.fillStyle='#ebe9d6';c.font='bold 52px monospace';c.fillText('MOTOROLA',12,62);c.font='42px monospace';c.fillText('MC68000',12,120)})
plane(board,decal(cpu),1.08,.34,.84,-1.764,.931).rotation.x=-Math.PI/2
for(let j=0;j<25;j++)for(let s of [-1,1])box(board,metal,.026,.098,.072,.28+j*.046,-1.85,.931+.25*s)
for(let i=0;i<5;i++)box(drive,i%2?red:yellow,.06,.04,.76,1.26+i*.069,-1.016,.1)
for(let i of [-1,1])for(let j of [-1,1])cyl(drive,seam,.058,.016,.373+1.06*i,-1.026,.16+j*.985)
const projector=new T.Vector3(),ray=new T.Raycaster()
const palette=[0xd63d20,0xf37c1e,0xf6b324,0x188878,0x17544f]
const colored=palette.map(x=>mat(x))
const objects=[group(scene),group(scene),group(scene)],piano=objects[0],stack=objects[1],mouseKit=objects[2]
const panel=group(piano)
for(let i=2;i<4;i++)panel.add(keys.children[i].clone())
const keyDeck=group(panel); keyDeck.rotation.x=.098
for(let i=0;i<3;i++)keyDeck.add(deck.children[i].clone())
const keycaps=[],picks=[]
let index=3
lines.forEach((row,j)=>row.forEach((s,i)=>{
 const cap=group(keyDeck)
 for(let k=0;k<3;k++)cap.add(deck.children[index++].clone())
 const {x,z}=cap.children[0].position
 
 const geo=cap.children[0].geometry;geo.computeBoundingBox()
 const wide=geo.boundingBox.max.x*2
 const letter=plane(cap,decal(labels),wide,.287,x,.404,z);letter.rotation.x=-Math.PI/2
 const uv=letter.geometry.attributes.uv
 for(let n=0;n<4;n++)uv.setXY(n,.5+(x+(uv.getX(n)-.5)*wide)/4.4,.5+(-z+(uv.getY(n)-.5)*.287)/1.65)
 const tone=keycaps.length%5
 const item={cap,s,j,i,tone,at:-2000,delay:(x+2.23)*97+j*28}
 cap.children.forEach(o=>{o.userData.keyIndex=keycaps.length;picks.push(o)})
 keycaps.push(item)
}))
floor(piano,.04,-.38,.13,6.1,2.94,.65)
const disks=[]
const diskNames=['System','MacPaint','MacWrite']
for(let i=0;i<3;i++){
 const o=group(stack);disks.push(o)
 const m=[red,cyan,yellow][i]
 box(o,m,2.89,3.01,.139,0,0,0,.052)
 box(o,slot,1.928,1.08,.01,.02,.97,.074,.005)
 box(o,chrome,1.58,1.06,.067,-.131,.989,.106,.031)
 box(o,black,.344,.822,.018,.303,.993,.142,.008)
 box(o,rubber,.294,.778,.014,.303,.993,.154,.006)
 box(o,light,2.32,1.465,.016,0,-.748,.078,.007)
 const art=texture(768,480,c=>{
  c.fillStyle='#fdf3d8';c.fillRect(0,0,768,480)
  c.fillStyle='#211f18';c.font='bold 47px Georgia';c.fillText('Macintosh',36,74)
  c.font='bold 35px monospace';c.fillText('400K',640,71)
  c.fillRect(31,105,706,4)
  c.font='italic 87px Georgia';c.fillText(diskNames[i],37,245)
  c.fillRect(34,274,701,2);c.font='27px monospace';c.fillText('APPLE COMPUTER, INC.',36,367)
  inks.forEach((col,k)=>{c.fillStyle=col;c.fillRect(k*154,415,155,65)})
 })
 plane(o,new T.MeshBasicMaterial({map:art}),2.32,1.46,0,-.748,.09)
 for(let s of [-1,1]){
  box(o,slot,.155,.199,.023,1.288*s,-1.211,.076,.011)
  box(o,rubber,.135,.11,.026,1.288*s,-1.174,.084,.009)
  tube(o,seam,.04,.02,1.282*s,.22,.07)
 }
 box(o,black,1.54,.88,.024,0,1,-.076,.011)
 tube(o,metal,.624,.035,0,-.142,-.078)
 tube(o,slot,.249,.044,0,-.142,-.086)
 box(o,metal,.204,.204,.017,0,-.142,-.109)
}
const padArt=texture(768,614,c=>{
 c.fillStyle='#153f3a';c.fillRect(0,0,768,614)
 c.fillStyle='#f8edca88';for(let i=0;i<768;i+=18)for(let j=0;j<614;j+=18)c.fillRect(i,j,2,2)
 c.fillStyle='#f8edca';c.font='bold 40px Georgia';c.fillText('Macintosh',36,570)
 inks.forEach((m,k)=>{c.fillStyle=m;c.fillRect(568+k*26,0,26,614)})
})
box(mouseKit,slot,3.96,.14,3.18,0,-.19,0,.066)
plane(mouseKit,new T.MeshBasicMaterial({map:padArt}),3.88,3.108,0,-.115,0).rotation.x=-Math.PI/2
const pet=group(mouseKit)
for(const a of mouse.children)pet.add(a.clone())
pet.scale.setScalar(1.3)
const cable=group(pet)
cord([[0,.092,-.66],[0,.08,-1.03],[.168,.1,-1.46],[.599,.146,-1.7],[.98,.181,-1.72],[1.1,.19,-1.89]],.033,rubber)
cable.add(wires.children[wires.children.length-1])
box(cable,rubber,.226,.157,.29,1.1,.194,-1.994,.033)
box(cable,metal,.186,.111,.126,1.1,.194,-2.189,.018)
for(let i=0;i<5;i++)box(cable,slot,.012,.01,.064,1.036+.032*i,.252,-2.198)

floor(mouseKit,.11,-.303,.176,5.51,4.86,.65)
let turn=0,tapTime=-5000,waveTime=-5000
export function pressKey(x,y,name){
 let k
 if(name!==undefined)k=keycaps.find(k=>k.s===name)
 else{
  ray.setFromCamera({x,y},camera)
  const hit=ray.intersectObjects(picks,false)[0]
  if(hit)k=keycaps[hit.object.userData.keyIndex]
 }
 if(!k)return null
 k.at=performance.now()
 projector.setFromMatrixPosition(k.cap.children[2].matrixWorld).project(camera)
 return {x:(projector.x+1)/2,y:(1-projector.y)/2,value:k.s,tone:k.tone,pitch:Math.pow(2,(k.i+12-k.j*4)/12)*220}
}
export function toyAction(i){
 if(i===0)waveTime=performance.now()
 if(i===1)turn+=1
 if(i===2)tapTime=performance.now()
}
const printer=group(scene)
box(printer,base,5.72,.38,2.87,0,-1.411,0,.13)
box(printer,slot,5.71,.079,2.83,0,-1.245,0,.034)
box(printer,light,5.78,.97,2.89,0,-.778,0,.132)
box(printer,shade,4.76,.21,1.75,-.131,-.326,-.18,.076)
box(printer,black,4.57,.172,1.22,-.12,-.263,-.29,.077)
const roller=cyl(printer,rubber,.177,4.26,-.13,-.144,-.607);roller.rotation.z=Math.PI/2
for(let j=0;j<15;j++)box(printer,seam,4.21,.034,.026,-.122,-.286,.43+.047*j,.008)
box(printer,slot,.454,.04,1.55,2.518,-.283,-.295,.015)
for(let i=0;i<3;i++)box(printer,i===2?cyan:light,.31,.09,.291,2.518,-.236,.226-i*.357,.035)
const led=box(printer,flat(0x9eff7c),.088,.032,.088,2.52,-.24,-.85,.014)
const head=group(printer,0,-.062,.022)
box(head,metal,.57,.28,.37,0,0,0,.041)
for(let j=0;j<6;j++)box(head,slot,.046,.031,.291,-.209+.081*j,.144,0)
box(printer,mat(0x5e6058),4.44,.114,.524,-.141,-.021,.198,.047)
for(let j=0;j<5;j++)box(printer,colored[j],.118,.278,.015,-1.901+j*.118,-.764,1.451)
plane(printer,decal(logo),.268,.313,-2.352,-.759,1.46)
const brand=texture(512,100,c=>{c.font='48px Georgia';c.fillStyle='#27251d';c.fillText('ImageWriter',8,70)})
plane(printer,decal(brand),2.14,.389,.017,-.76,1.46)
for(let i=0;i<14;i++)box(printer,slot,.039,.34,.015,1.547+i*.066,-.782,1.449)
const knob=cyl(printer,shade,.273,.296,2.94,-.728,-.625);knob.rotation.z=Math.PI/2
for(let j=0;j<20;j++){
 const a=j*Math.PI/10
 box(printer,base,.273,.024,.025,2.94,-.728+.274*Math.cos(a),-.625+.274*Math.sin(a)).rotation.x=a
}
floor(printer,0,-1.665,.028,8.1,4.16,.9)
const sheet=texture(1024,820,()=>{}),paper=plane(printer,new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide}),3.85,3.08,-.142,1.44,-.34)
paper.rotation.x=-.16
const sheetUV=paper.geometry.attributes.uv
export function imprint(source,custom,sign){
 const c=sheet.image.getContext('2d')
 c.fillStyle='#fffbec';c.fillRect(0,0,1024,820)
 c.fillStyle='#272622';c.textAlign='left'
 for(let side of [32,992]){
  c.strokeStyle='#868373';c.setLineDash([8,9]);c.beginPath();c.moveTo(side===32?66:958,0);c.lineTo(side===32?66:958,820);c.stroke()
  for(let j=0;j<17;j++){c.beginPath();c.arc(side,25+48*j,10,0,Math.PI*2);c.fill()}
 }
 c.font='bold 38px monospace';c.fillText('MACINTOSH 128K',102,77);c.fillText('1984',822,77);c.fillRect(102,99,820,3)
 if(custom){c.imageSmoothingEnabled=false;c.drawImage(source,107,146,810,448)}
 else{c.save();c.translate(145,139);c.lineWidth=5.5;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#1a1914';c.scale(3.38,3.38);c.setLineDash([]);c.stroke(new Path2D(hello));c.beginPath();c.arc(215,110,3.9,0,7);c.fill();c.restore()}
 c.fillRect(102,647,820,3);c.font='28px monospace';c.fillText(sign||'APPLE COMPUTER, INC.',102,706,617)
 for(let k=0;k<5;k++){c.fillStyle=inks[k];c.fillRect(768+k*31,672,31,39)}
 sheet.needsUpdate=true
}
let stackPos=0
function exhibit({locked,now,act,separation,toy,toyScale,toolX,toolY,still,printScale,feed,phase,fx,clock}){
 const fly=1-act
 const ease=still?1:Math.min(1,fx)
 stackPos+=(turn-stackPos)*ease
 objects.forEach((obj,i)=>{
  const d=Math.min(1,Math.abs(toy-i))
  obj.visible=toyScale>.001&&d<.99
  if(!obj.visible)return
  obj.position.copy(rig.position)
  obj.position.x+=2*(i-toy)
  obj.position.y+=(i===2?-.157:0)+.1-2.86*separation
  obj.scale.setScalar(toyScale*(1-d)*(i===0?1.03:i===1?.823:.975))
  obj.rotation.set([.91,.053,.955][i]+toolY*.132,(i===2?.29:-.22)+toolX*.28+fly*4+d*3.4,[.103,-.085,.131][i]+fly)
 })
 if(piano.visible){
  for(let k of keycaps){
   const pulse=locked?0:Math.max(0,1-Math.abs(clock-waveTime-k.delay-140)/175),a=locked?0:Math.max(0,1-(clock-k.at)/460)
   k.cap.position.y=still?0:.18*pulse-.091*Math.sin(a*Math.PI)
   k.cap.children[2].material=a>0||pulse>.06?colored[k.tone]:keyIvory
  }
 }
 if(stack.visible)disks.forEach((o,i)=>{
  const angle=(i-(locked?0:stackPos))*Math.PI*2/3,depth=Math.cos(angle)
  o.position.set(Math.sin(angle)*1.64,-.103+depth*.254,depth*.71)
  o.rotation.z=-Math.sin(angle)*.37
  o.rotation.y=Math.sin(angle)*.385
 })
 if(mouseKit.visible){
  const tap=locked?0:Math.max(0,1-(clock-tapTime)/390)
  pet.position.set(toolX*.79,.162+(still?0:.25*Math.sin(tap*Math.PI)),toolY*.54)
  pet.rotation.y=-.17-toolX*.32
  pet.children[5].position.y=.306-.055*tap
 }
 printer.visible=printScale>.001
 if(printer.visible){
  printer.position.copy(rig.position);printer.position.y+=2.69*Math.sin(phase*Math.PI)-.436*printScale
  printer.scale.setScalar(printScale)
  printer.rotation.set(.284,-.292,-.026)
  paper.scale.y=Math.max(.001,feed)
  paper.position.y=-.13+1.519*feed;paper.position.z=-.321-.245*feed
  for(let j=2;j<4;j++)sheetUV.setY(j,1-feed)
  sheetUV.needsUpdate=true
  head.position.x=-.139+1.76*Math.cos(feed*(locked?4:12)*Math.PI)
  led.visible=true
 }
}

// Studio lighting and molded case finish
const finishes=[
 [0xe5d9c1,0xd9cbb2,0xb8a98f,0xc3b59a],
 [0x56606c,0x444d57,0x343c48,0x777f89],
 [0xec714b,0xc95130,0x9c3117,0xde5c38],
 [0x81bcb6,0x5c9796,0x32666a,0x608886],
 [0xb6a7d8,0x9886b9,0x706193,0x9880b8]
].map(list=>list.map(n=>new T.Color(n)))
const casings=[light,caseMat,shade,base]
const keyIvory=mat(0xe1d5be,.57)
for(const obj of [...deck.children,...keyDeck.children]){
 if(obj.material===light)obj.material=keyIvory
}
let paint=0
export function finish(i){paint=i}
function paintSurface(alpha){
 casings.forEach((m,j)=>m.color.lerp(finishes[paint][j],alpha))
 for(let m of bevels)m.material.color.lerp(paint?finishes[paint][1]:neutral,alpha)
}
const neutral=new T.Color(0xffffff)
const bevels=face.children.filter(o=>o.material?.vertexColors)
const lightSource=scene.children.find(o=>o.isDirectionalLight)
lightSource.position.set(-6,8,5)
lightSource.intensity=2.11
lightSource.castShadow=true
lightSource.shadow.mapSize.set(1024,1024)
Object.assign(lightSource.shadow.camera,{left:-6.4,right:6.4,top:6.4,bottom:-6.4,near:.1,far:29})
lightSource.shadow.bias=-.00033
lightSource.shadow.normalBias=.027
lightSource.shadow.radius=3.2
scene.add(lightSource.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const keyLight=new T.DirectionalLight(0xfff8eb,.49)
keyLight.position.set(3,2,-4);scene.add(keyLight)
for(const m of [...casings,metal,keyIvory,rubber]){
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
   float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);
   outgoingLight=outgoingLight*(.966+.056*grain)+edge*vec3(.082,.074,.06);
   #include <opaque_fragment>`)
 }
}
function ribbonSlot(x,y,z,w,h,matl=slot){box(rear,matl,w,h,.045,x,y,z,.014)}
for(let s of [-1,1]){
 tube(rear,slot,.064,.046,s*1.45,1.86,-1.964)
 tube(rear,metal,.038,.05,s*1.45,1.86,-1.97)
 for(let j=0;j<10;j++)ribbonSlot(s*(.61+j*.097),-1.034,-1.958,.041,.178)
}
ribbonSlot(1.152,1.11,-1.961,.41,.42,shade);ribbonSlot(1.152,1.11,-2.001,.279,.303,black)
ribbonSlot(1.152,1.111,-2.032,.191,.237,rubber)
ribbonSlot(1.15,1.178,-2.06,.025,.061,light)
for(let j=0;j<6;j++)for(let n=0;n<4;n++)tube(rear,slot,.012,.046,-1.3+j*.49+n*.056,-1.55,-2.048)
for(let j=0;j<4;j++)box(face,slot,.055,.045,.063,-1.26+j*.08,-2.41,1.732,.012)
const bottomShade=decal(texture(512,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#180d0000');g.addColorStop(1,'#1a0f0045')
 c.fillStyle=g;c.fillRect(0,0,w,h)
}))
plane(face,bottomShade,3.51,.66,0,-1.853,1.917)
const aura=decal(texture(512,256,(c,w,h)=>{
 const g=c.createRadialGradient(260,132,33,256,128,249)
 g.addColorStop(0,'#15110baa');g.addColorStop(1,'#15110b00')
 c.fillStyle=g;c.fillRect(0,0,w,h)
}))
const contact=plane(ground,aura,6.3,5.67,.45,-2.657,.61)
contact.rotation.x=-Math.PI/2
const glow=texture(720,540,(c,w,h)=>{
 let l=c.createLinearGradient(0,0,w,h*.8)
 l.addColorStop(0,'#fff8db56');l.addColorStop(.37,'#fff3e409');l.addColorStop(.38,'#fff7ea04');l.addColorStop(.99,'#fff0ed00')
 c.fillStyle=l;c.fillRect(0,0,w,h)
 c.strokeStyle='#e3f6ff57';c.lineWidth=3
 c.beginPath();c.moveTo(13,98);c.quadraticCurveTo(21,19,65,18);c.lineTo(289,17);c.stroke()
})
shine.map=glow
scene.traverse(o=>{
 if(!o.isMesh||o.material.transparent||!o.material.isMeshStandardMaterial)return
 o.receiveShadow=true
 if(o.geometry.type==='BoxGeometry'||o.geometry.type==='RoundedBoxGeometry'){
  const p=o.geometry.parameters
  if(!p||p.width*p.height*p.depth>.005)o.castShadow=true
 }
})
const bootScreen=texture(720,540,()=>{})
const bootCtx=bootScreen.image.getContext('2d')
const script=new Path2D(hello)
let lastBoot=-1
function writeHello(k){
 const frame=Math.round(k*48)
 if(frame===lastBoot)return
 lastBoot=frame
 const c=bootCtx
 c.fillStyle='#121a19';c.fillRect(0,0,720,540)
 const g=c.createRadialGradient(305,221,5,340,280,449)
 g.addColorStop(0,'#2e3c35');g.addColorStop(.85,'#0c1514');g.addColorStop(1,'#050909')
 c.fillStyle=g;c.fillRect(0,0,720,540)
 c.save();c.translate(123,126);c.scale(2.1,2.1)
 c.shadowColor='#edffe2bb';c.shadowBlur=8;c.strokeStyle=c.fillStyle='#fffbe9';c.lineCap='round';c.lineJoin='round';c.lineWidth=5.6
 c.setLineDash([Math.max(.001,1112*k),2500])
 if(k>.005)c.stroke(script)
 if(k>.962){c.beginPath();c.arc(215,110,4,0,Math.PI*2);c.fill()}
 c.restore();c.fillStyle='#0002';for(let j=0;j<540;j+=3)c.fillRect(0,j,720,1)
 bootScreen.needsUpdate=true
}
export function saveSheet(){
 return sheet.image
}
export function anchor(index){
 const [part,x,y,z]=[[glass,1.06,.73,2.118],[board,1.12,-1.76,1.02],[drive,1.39,-1.11,1.1]][index]
 projector.set(x,y,z);part.localToWorld(projector);projector.project(camera)
 return [(1+projector.x)/2,(1-projector.y)/2]
}
export function posterImage(){
 const cv=document.createElement('canvas');cv.width=1800;cv.height=2520
 const c=cv.getContext('2d')
 c.fillStyle='#f6e8cf';c.fillRect(0,0,1800,2520)
 c.fillStyle='#191713';c.font='900 184px JP';c.fillText('マッキントッシュ',128,276)
 c.font='800 122px Tight';c.fillText('MACINTOSH 128K',132,422)
 c.font='500 36px Mono';c.fillText('JAN 24, 1984',1391,416)
 for(let j=0;j<5;j++){c.fillStyle=inks[j];c.fillRect(674+j*87,1460,87,1060)}
 const oldSize=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),oldRatio=ratio,oldPos=rig.position.clone(),oldScale=rig.scale.x,oldRot=rig.rotation.clone()
 camera.left=-5;camera.right=5;camera.updateProjectionMatrix()
 renderer.setPixelRatio(1);renderer.setSize(1900,1900,false)
 rig.position.set(-.03,.32,0)
 const bounds=new T.Box3()
 rig.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent)return
  o.updateWorldMatrix(true,false)
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
 })
 const dims=bounds.getSize(new T.Vector3()),middle=bounds.getCenter(new T.Vector3())
 const factor=Math.min(8.92/dims.x,8.51/dims.y)
 rig.scale.multiplyScalar(factor)
 rig.position.sub(middle.sub(rig.position).multiplyScalar(factor))
 rig.position.x+=.03;rig.position.y-=.32
 renderStudio()
 c.drawImage(renderer.domElement,0,324,1800,1800)
 rig.position.copy(oldPos);rig.scale.setScalar(oldScale);rig.rotation.copy(oldRot)
 renderer.setPixelRatio(pr);renderer.setSize(oldSize.x,oldSize.y,false)
 camera.left=-5*oldRatio;camera.right=5*oldRatio;camera.updateProjectionMatrix()
 renderStudio()
 c.fillStyle='#191713';c.font='900 180px JP';c.fillText('革新',1290,2198);c.fillText('未来',1290,2392)
 c.font='800 46px Tight'
 ;['Motorola 68000','8 MHz  /  128 KB RAM','400 KB floppy drive'].forEach((s,j)=>c.fillText(s,128,2100+j*56))
 for(let i=0;i<106;i++)c.fillRect(130+4*i,2260,i%3+1,86)
 c.font='31px Mono';c.fillText('M0001    ·    1984',130,2394)
 const data=c.getImageData(0,0,1800,2520)
 for(let i=0;i<data.data.length;i+=4){const n=(Math.random()-.5)*12;for(let j=0;j<3;j++)data.data[i+j]+=n}
 c.putImageData(data,0,0)
 return cv
}
function renderStudio(){
 lightSource.target.position.copy(rig.position)
 lightSource.position.copy(rig.position).add(new T.Vector3(-6,8,5))
 renderer.render(scene,camera)
}

let ratio=1
export function resize(w,h){ratio=w/h;camera.left=-5*ratio;camera.right=5*ratio;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio,2,2300/w));renderer.setSize(w,h,false)}
const TAU=2*Math.PI
export function pose({cx,cy,scale,rx,ry,rz,open,part,screen,end,off,extras,zoom}){
 rig.position.set((cx-.5)*10*ratio,(.5-cy)*10,0)
 rig.visible=scale>.001;rig.scale.setScalar(Math.max(.0001,scale))
 rig.rotation.set(rx,ry,rz)
 rear.position.set(0,.54*open,-2.59*open)
 cut.visible=open>.02
 const boardUp=1-Math.abs(zoom-1),driveUp=Math.max(0,zoom-1)
 board.rotation.x=.21*open*boardUp
 face.position.z=2.38*open
 glass.position.z=2.38*open
 glass.position.y=0
 board.position.set(-.13*open,-open*(1.18+.33*boardUp),(.15+boardUp*.43)*open)
 drive.position.set(0,-.17*open,open*(.34+.81*driveUp))
 disk.position.z=.861+open*(1.26+1.13*driveUp)
 disk.rotation.x=.27*open
 keys.visible=mouse.visible=off<.97
 keys.position.set(-off*4,-2.43-5*off,3.63+off*2)
 keys.rotation.z=-off*.48
 mouse.position.set(3.32+off*5,-2.48-off*4,3.59)
 mouse.rotation.y=-.078+off*TAU
 wires.visible=off<.19
 ground.visible=off<.35
 paintSurface(extras.still?1:extras.fx)
 writeHello(extras.boot)
 monitor.material.map=end?happy:bootScreen
 monitor.visible=sheen.visible=screen<.99
 shine.opacity=extras.still?.055:.062+.16*(1+Math.cos(ry*4+extras.now*.00087))

 exhibit(extras);renderStudio()
}
export {hello as writing}

// The same physical CRT as the tour. Project its local axes into CSS pixels
// with the orthographic camera so pointer input stays on the moving glass.
const tubeCorner=new T.Vector3()
export function arcadePose({x,y,width,pitch,yaw},panel){
 const unit=width/2.8
 // Offset the rig so the centre of the glass, rather than its base, is targeted.
 const origin=tubeCorner.set(0,.645,2.03).applyEuler(rig.rotation.set(pitch,yaw,0))
 pose({cx:(x-unit*origin.x)/innerWidth,cy:(y+unit*origin.y)/innerHeight,
  scale:unit*10/innerHeight,rx:pitch,ry:yaw,rz:0,off:0,zoom:0,open:0,screen:1,
  extras:{still:true,locked:true,boot:1,fx:1,now:0,clock:0,toyScale:0,printScale:0,toy:0}})
 function sample(u,v){
  tubeCorner.set(u,v,0)
  monitor.localToWorld(tubeCorner).project(camera)
  return [(1+tubeCorner.x)*innerWidth/2,(1-tubeCorner.y)*innerHeight/2]
 }
 const [left,top]=sample(-1.4,1.05),right=sample(1.4,1.05),bottom=sample(-1.4,-1.05)
 panel.style.transform='matrix('+[(right[0]-left)/880,(right[1]-top)/880,(bottom[0]-left)/660,(bottom[1]-top)/660,left,top].join(',')+')'
}
