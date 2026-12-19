// Molded shells and original landscape labels, drawn once at print resolution.
export function drawCartridge(canvas,dark){
 const c=canvas.getContext('2d')
 let state=601
 const random=()=>((state=(state*16807)%2147483647)/2147483647)
 function grad(a,b,d,e,...colors){
  const g=c.createLinearGradient(a,b,d,e)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function poly(color,...points){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
 }
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function label(str,x,y,font,color){c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(str,x,y)}
 const path=new Path2D('M12 431V94Q12 74 31 74H68Q78 74 82 57L88 39Q91 30 114 27Q360 -13 606 27Q629 30 632 39L638 57Q642 74 652 74H689Q708 74 708 94V431Q708 447 692 447H28Q12 447 12 431Z')
 c.save()
 for(let y=19;y>=0;y--){
  c.setTransform(1,0,0,1,0,y)
  c.fillStyle=y>14?'#151416':y>4?(dark?'#222127':'#736e64'):(dark?'#0b0b10':'#a79f93')
  c.fill(path)
 }
 c.restore()
 const plastic=dark?['#68646a','#323138','#1b1a1f']:['#f0ebe1','#c9c6bc','#aca79e']
 c.fillStyle=grad(180,-30,470,500,...plastic);c.fill(path)
 c.save();c.clip(path)
 c.lineWidth=10;c.strokeStyle='#ffffff48';c.stroke(path)
 for(const x of [16,609]){
  rect(x,79,95,356,grad(x,0,x+95,0,'#fff2','#fff0','#0001','#0005'),8)
  for(let i=0;i<17;i++){
   const y=97+i*14
   rect(x-4,y,95,10,grad(0,y,0,y+10,'#0008','#0003','#0001','#fff7'),4)
  }
  rect(x+24,333,48,85,grad(x+24,0,x+72,0,'#0005','#0001','#fff4'),20)
  disk(x+48,384,13,'#0005');disk(x+48,384,9,'#111a')
 }
 rect(124,59,472,332,grad(0,59,0,391,'#0008','#0004','#fff6'),20)
 rect(131,66,458,318,'#141217',15)
 poly('#0005',335,406,385,406,360,428)
 poly('#fff4',339,407,381,407,360,424)
 label('N  6  4     /     G A M E   P A K',360,48,'bold 15px monospace',dark?'#e9dcc688':'#21141188')
 c.restore()
 c.save()
 rect(135,70,450,310,'#111',13);c.clip()
 c.translate(135,70)
 if(dark){
  rect(0,0,450,310,grad(0,0,0,270,'#230d26','#cd211d','#ffac31','#350c1a'))
  disk(225,145,116,'#ff651b');disk(225,145,100,'#ffb92d')
  for(let i=0;i<32;i++)rect(random()*420,45+random()*125,20+random()*95,random()*4,'#90182d69')
  for(let i=0;i<3;i++)for(let x=0;x<480;x+=6){
   let y=155+32*i+26*Math.sin(x*.025+i)-random()*14
   rect(x,y,7,170,['#b63220','#651622','#210f1b'][i])
  }
  for(let side of [-1,1]){
   c.save();c.translate(225,0);c.scale(side,1)
   for(let j=0;j<4;j++){
    const x=18+j*25,y=[52,88,121,94][j]
    poly('#241021',x,254,x,y,x+10,y-36,x+14,y+32,x+24,y+40,x+24,255)
    rect(x+4,y+21,2,60,'#ff490c')
    for(let k=0;k<4;k++)rect(x+9,y+30+k*8,5,2,'#f09038')
   }
   poly('#110d18',0,117,24,93,110,223,220,185,230,280,0,280)
   poly('#e13816',0,155,22,169,6,174)
   poly('#ffba27',3,159,17,168,8,169)
   c.restore()
  }
  for(let i=0;i<180;i++)rect(random()*450,random()*265,2,1+random()*5,'#ffbb53a3')
  label('D O O M',225,252,'900 80px Arial','#ffbe47')
 }else{
  rect(0,0,450,310,grad(0,0,0,205,'#0951ca','#55ccff','#f9ffdd'))
  for(let [x,y] of [[25,89],[359,56],[98,42],[410,114]]){
   for(let j=0;j<3;j++)disk(x+j*26,y+(j%2?-12:0),21,'#fffdeb')
   rect(x-38,y,146,14,'#fffdeb',7)
  }
  for(let i=0;i<12;i++){
   const x=i*45-30,y=100+random()*78
   rect(x,y,74,182,grad(x,y,x+70,y,'#cffa50','#58bc36','#098a60'),36)
   rect(x+10,y+20,11,30,'#fff6',6)
  }
  rect(148,140,156,93,'#e19171')
  for(const [x,y,w] of [[225,76,65],[163,122,43],[287,122,43],[119,160,33],[331,160,33]]){
   rect(x-w/2,y,w,120,grad(x-w/2,0,x+w/2,0,'#ffe9cc','#fffdf4','#f1ad84'))
   rect(x-5,y+12,10,19,'#21458d',5)
   poly('#e42820',x-w*.68,y,x,y-w*.88,x+w*.68,y)
   poly('#a91132',x,y,x,y-w*.88,x+w*.68,y)
   rect(x-1,y-w*.88-19,3,21,'#ffe5ac')
   poly('#ff3b17',x,y-w*.88-19,x+25,y-w*.88-13,x,y-w*.88-6)
  }
  rect(185,156,80,80,'#fff5db');poly('#de291f',171,156,225,117,279,156)
  rect(209,176,32,54,'#612e36',15)
  for(let x=0;x<500;x+=35)disk(x,243+16*Math.sin(x*.04),36,'#138045')
  for(const x of [55,390]){
   disk(x,150,21,'#ff8200');disk(x,147,18,'#ffde17');rect(x-4,135,8,24,'#fff6ac',4)
  }
  const letters='SUPER'
  for(let i=0;i<5;i++){
   const x=107+i*59,y=249+Math.sin(i*3)*7
   const font='900 81px Arial'
   c.strokeStyle='#151c42';c.lineWidth=13;c.font=font;c.textAlign='center'
   c.strokeText(letters[i],x,y)
   label(letters[i],x,y,font,['#ff3222','#20b6ff','#ffcf00','#38d755','#ff3827'][i])
  }
 }
 rect(0,266,450,44,'#14141a')
 label(dark?'NUS–NDME      ◆      1997':'NUS–NSME      ◆      1996',225,295,'bold 21px monospace','#fff3d9')
 rect(0,0,450,310,grad(30,0,300,300,'#fff0','#fff2','#fff0','#0001'))
 c.restore()
 const data=c.getImageData(0,0,720,478)
 for(let i=0;i<data.data.length;i+=4){
  const n=(random()-.5)*17
  for(let j=0;j<3;j++)data.data[i+j]+=n
 }
 c.putImageData(data,0,0)
}
