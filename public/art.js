// All artwork drawn on an integer grid. Cache the night scene once.
const canvas=document.querySelector('#night')
let c=canvas.getContext('2d')
const W=400,H=164,round=Math.round,sin=Math.sin,cos=Math.cos
const ink='#100f25',fur='#25203e',lit='#494064',blue='#73628b',peach='#ffad80',sun='#ffde93',milk='#fff1c8'
function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,a,b,color){
  b=round(b)
  for(let j=-b;j<=b;j++){
    let d=round(a*Math.sqrt(1-j*j/(b+.25)**2))
    r(x-d,y+j,2*d+1,1,color)
  }
}
function line(x,y,u,v,n,col){
  const len=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let i=0;i<=len;i++)r(x+(u-x)*i/len,y+(v-y)*i/len,n,n,col)
}
function star(x,y,n,col){
  r(x-n,y,n*2+1,1,col);r(x,y-n,1,n*2+1,col)
  if(n>=3)r(x-1,y-1,3,3,col)
}
let seed=347
function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
const bg=document.createElement('canvas');bg.width=W;bg.height=H
const fg=c;c=bg.getContext('2d')
const sky=['#252055','#34286a','#44327c','#553b89','#654696','#80529e','#a360a2','#c6759f','#fa989c']
sky.forEach((col,i)=>r(0,i*11,W,11,col))
const stars=Array.from({length:76},()=>[rand(350)+25,rand(65),rand(44)])
stars.forEach(([x,y])=>r(x,y,1,1,'#ebc9ee'))
for(let i=0;i<16;i++){
  let x=rand(400),y=36+rand(47)
  for(let j=0;j<6;j++)r(x+rand(20),y+rand(5),rand(33)+4,2,'#e8a9d84d')
}
for(let i=3;i>0;i--)oval(174,31,19+i*5,19+i*5,'#ffc39914')
oval(174,31,19,19,sun);oval(173,30,18,18,milk)
for(const [x,y,a] of [[163,32,3],[168,38,2],[180,20,2],[182,24,1]])oval(x,y,a,a,'#ffe4aa')
for(let i=0;i<8;i++)r(152+rand(54),45+rand(6),rand(30)+4,1,'#f3b1c2aa')
for(let h=0;h<2;h++){
  for(let x=0;x<W;){
    let w=rand(19)+9,y=rand(24)+54+h*16,paint=['#463567','#27234d'][h]
    r(x,y,w,48,paint); r(x+3,y-3,5,5,paint)
    if(rand(3)===1)r(x+w-4,y-10,1,12,paint)
    for(let u=x+3;u<x+w-2;u+=5) for(let v=y+5;v<103;v+=6)if(rand(3)===1) r(u,v,2,3,['#af739e',peach,'#75619a',sun][rand(4)])
    x+=w
  }
}
for(const x of [53,124,229,337]){
  r(x-2,0,10,105,ink);r(x,0,6,105,'#442942');r(x,0,1,105,'#945067');r(x+6,0,1,105,'#aa6171')
}
r(0,97,400,17,ink);r(0,98,400,2,'#b06368');r(0,100,400,3,'#68384b')
for(const flip of [false,true]){
  c.save()
  if(flip){c.translate(W,0);c.scale(-1,1)}
  r(0,0,52,104,'#211931')
  for(let k=0;k<5;k++){r(k*11,0,9,102,'#382239');r(k*11,0,2,102,'#4b2c41')}
  for(let j=0;j<3;j++){
    let y=32+j*35
    for(let x=1;x<46;){
      let w=5+rand(7),h=12+rand(15)
      r(x,y-h,w,h,['#883c50','#634568','#357075','#a95950'][rand(4)])
      r(x+1,y-h,1,h,'#ffdfa830');r(x+1,y-6,w-2,1,peach)
      r(x+1,y-h+3,w-2,1,'#e29774');x+=w+1
    }
    r(0,y,54,7,ink);r(0,y,54,3,'#80505c');r(0,y,54,1,peach)
  }
  for(let k=0;k<8;k++){
    let x=rand(87),y=-4
    for(let j=rand(10)+2;j>0;j--){
      let side=j%2?1:-1
      line(x,y,x+side*2,y+6,1,'#214350')
      x+=2*side;y+=6
      let col=['#297073','#244757','#43867f'][rand(3)]
      oval(x+side*4,y,4,2,col);r(x+side*7-1,y+1,3,2,col);r(x+side*3-1,y-2,3,1,'#86ad8e')
    }
  }
  c.restore()
}
for(let i=0;i<4;i++){
  let y=106+i*15
  r(0,y,400,15,'#623245');r(0,y,400,12,['#95505b','#ae5d5e','#9c5059','#793d50'][i])
  r(0,y,400,1,'#e28469');r(0,y+14,400,1,'#422339')
  for(let j=0;j<34;j++)r(rand(400),y+2+rand(10),rand(24)+2,1,j%2?'#ffb47847':'#451b352e')
  for(let x=i*67%141;x<400;x+=141)line(x,y,x-4,y+13,1,'#612f45')
}
// Lacquered lantern
for(let j=4;j>=1;j--)oval(81,39,14+j*7,20+j*7,'#ff884519')
r(80,0,3,22,ink);r(73,16,17,6,ink);r(73,57,17,6,ink)
oval(81,39,16,19,'#e95b46');oval(81,39,14,19,peach);oval(81,39,11,18,sun)
for(let y=23;y<57;y+=5)r(67,y,29,1,'#e5714855')
r(80,63,2,7,sun);r(78,69,6,8,'#ed5c4b');r(80,69,1,9,peach)
// Cushion
oval(282,142,94,10,'#401e38');oval(282,132,91,16,ink)
oval(282,132,89,14,'#852d50');oval(282,129,89,12,'#ff9b69');oval(282,128,89,11,'#cd4256')
oval(282,125,86,10,'#fb6e60');oval(280,130,70,7,'#9c3651')
for(let i=0;i<4;i++)r(203+i*48,141+sin(i)*3,4,2,'#ab3658')
for(let i=0;i<5;i++){line(195,134,184-i*2,146,1,'#e88361');line(370,133,380+i*2,145,1,'#e88361')}
// Potted leaves
for(const x of [16,385]){
  oval(x,125,22,4,'#49263d')
  for(let i=0;i<20;i++){
    let y=100-rand(37),u=x+rand(54)-27
    line(x,109,u,y,2,'#254452')
    oval(u,y,5,8,['#26515c','#327574','#173748'][rand(3)])
    line(u-3,y-4,u-1,y,1,'#65a187')
  }
  r(x-12,104,25,20,ink);r(x-11,104,23,18,'#c66758');r(x-8,105,3,16,'#ef8964')
  r(x-15,100,31,7,'#77354a');r(x-15,100,31,2,peach)
}
c=fg
function cat(t,s){
  const awake=s.state==='awake',risk=s.stir/100
  const dy=round(sin(t*2.3)*(awake?0:1.5))
  const lift=awake?13:round(risk*4)
  // Curled, striped tail
  for(let layer=0;layer<2;layer++)for(let i=0;i<=34;i++){
    let a=i/34*4.35,x=335+26*sin(a)+i*.42,y=115-23*(1-cos(a))+i*.12
    y+=sin(t*(2+7*risk))*(4+risk*9)*i/34-(awake?i*.8:0)
    let rad=layer?6:8
    oval(x,y,rad,rad,layer?(i%12<5?lit:fur):ink)
  }
  oval(293,100+dy,57,34,ink);oval(293,99+dy,55,31,blue)
  oval(294,102+dy,55,31,fur);oval(295,116,52,17,'#19172f')
  for(let i=0;i<3;i++)oval(290+i*11,73+dy+i,3,4+(i%2)*4,lit)
  oval(321,120,18,12,ink);oval(321,119,16,11,fur)
  c.save();c.translate(245,104-lift+dy)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    let tip=29+round(risk*4*sin(t*16)),h=38+(awake?5:0)+round(risk*4*cos(t*19))
    for(let j=0;j<=30;j++){
      const start=tip-round(.83*j),width=3+round(.93*j)
      r(start,-h+j,width,1,ink)
      if(j>2)r(start+2,-h+j,width-4,1,lit)
      if(j>7)r(start+5,-h+j,width-10,1,'#d97685')
    }
    c.restore()
  }
  oval(0,0,39,27,ink);oval(0,-1,37,25,blue);oval(0,1,37,25,fur)
  oval(0,8,36,18,'#201c36')
  for(let x=-8;x<=8;x+=8)oval(x,-20,2,x?3:6,lit)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    if(awake){
      oval(15,0,9,11,ink);oval(15,0,8,10,sun);oval(14,0,5,9,ink);r(10,-6,4,4,'white')
    }else{
      line(7,-1,11,3,3,ink);r(12,3,8,3,ink);line(19,3,23,-1,3,ink)
      r(12,3,8,1,'#dac7de');r(9,1,3,1,'#dac7de');r(20,1,3,1,'#dac7de')
    }
    oval(24,awake?12:9,5,2,'#bc647a')
    line(30,5,45,3,1,'#f3b299');line(30,10,44,13,1,'#f3b299')
    line(0,9,3,12,1,'#eabaaf');r(3,12,4,1,'#eabaaf');r(7,10,1,2,'#eabaaf')
    c.restore()
  }
  r(-3,5,7,2,peach);r(-2,7,5,1,peach);r(-1,8,3,1,peach)
  c.restore()
  for(const x of [217,270]){
    oval(x,128,13,7,ink);oval(x,127,11,6,lit);oval(x,129,11,4,fur)
    r(x-4,129,1,4,ink);r(x+2,129,1,4,ink)
  }
  if(awake||risk>.55){
    for(let i=0;i<3;i++){let x=208+i*11,y=42+(i===1?-8:0)+sin(t*15)*2;r(x,y,4,10,sun);r(x,y+13,4,4,sun)}
  }else for(let i=0;i<3;i++){
    let z=(t*.56+i)%3,k=z>1.6?2:1,x=266+z*11,y=52-z*13+sin(t+i)*2
    r(x,y,k*6,k,milk);r(x,y+5*k,k*6,k,milk);line(x,y+5*k,x+5*k,y,k,milk)
  }
}
function fish(x,y){
  oval(x,y,14,8,'#a93f4c');oval(x,y-1,13,7,'#ff873e')
  oval(x-2,y-4,8,3,sun)
  for(let i=0;i<=8;i++)r(x+11+i,y-2-i*.7,1,4+1.5*i,i>5?sun:'#ff8b3b')
  r(x+1,y-6,3,13,milk);r(x+8,y-4,2,9,milk)
  r(x-9,y-3,4,5,ink);r(x-9,y-3,2,2,'white')
  r(x-12,y+3,4,1,'#ad4343')
}
function bowl(x,t,empty){
  c.save(); c.translate(round(x),105)
  oval(0,34,47,6,'#54263c');oval(0,34,32,3,'#377481')
  r(-24,27,49,8,ink);r(-22,27,45,6,'#abeddf')
  oval(0,1,37,32,ink);oval(0,1,35,30,'#a2e6e2');oval(0,1,33,29,'#475579')
  r(-26,-28,53,12,'#587295')
  for(let j=-13;j<29;j++){
    const d=round(33*Math.sqrt(1-((j-1)/29)**2))
    r(-d,j,d*2+1,1,j<0?'#39bdc0':j<15?'#2596b0':'#1d688d')
  }
  oval(0,-12,30,4,'#6af3db');oval(0,-12,27,3,'#3bcfca')
  for(let i=0;i<8;i++)oval(i*5-17,25-Math.abs(i-4),4,2,i%2?'#b38aa0':peach)
  for(let i=0;i<4;i++){
    const y=17-(t*10+i*9)%31
    oval(-20+sin(t+i)*4,y,1+i%2,1+i%2,'#a4ffef')
  }
  if(!empty)fish(3+5*sin(t*1.6),5+sin(t*2.4)*3)
  r(-29,-32,59,8,ink);r(-27,-31,55,5,'#7da6c5');r(-27,-31,55,2,'#edfffd')
  r(-30,-9,4,12,'#d3ffff');r(-28,6,3,4,'#b9fff3');r(27,4,2,8,'#8ceee4')
  star(24,-13,3,'white');c.restore()
}
export function draw(t,s,fx){
  c.drawImage(bg,0,0)
  for(let i=0;i<stars.length;i+=6){
    let [x,y,k]=stars[i]
    if(sin(t*2+k)>.45&&x>60&&x<335)star(x,y,2,milk)
  }
  const theft=fx.type==='fish'&&fx.age<1.35
  const x=139-58*(theft?Math.max(0,1-(fx.age-.8)*2):s.stealth/100)
  bowl(x,t,theft||s.result==='won');cat(t,s)
  if(theft)fish(81-105*fx.age,109-74*sin(fx.age*2.85))
  if(fx.age<1.45)for(let i=0;i<24;i++){
    let a=i*2.4,d=(24+i%6*10)*fx.age
    star((theft?84:247)+d*cos(a),90+d*sin(a)-30*fx.age,fx.age<1?2:1,[sun,milk,peach][i%3])
  }
}
