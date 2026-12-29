(()=>{
const GLASS='#f8f9f1',DARK='#3f6633',MOSS='#5d8a46',FRESH='#7ea75c',PALE='#a9c587',SOIL='#5c4430',EARTH='#3b2b20',ROOT='#cdb48c';
const n=v=>+v.toFixed(1),range=(a,b,step)=>{const l=[];for(let v=a;v<b-.01;v+=step)l.push(n(v));return l};
const P=(p,d,a)=>el('path',{d,...a},p);
const line=(p,d,color,width=1,a={})=>P(p,d,{fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...a});
const fill=(p,d,color,k=1)=>P(p,d,{fill:color,'fill-opacity':k});
const flip=(g,wide)=>el('g',{transform:`translate(${wide} 0) scale(-1 1)`},g);
const oval=(x,y,a,b)=>`M${n(x-a)} ${n(y)}a${n(a)} ${n(b)} 0 1 0 ${n(2*a)} 0a${n(a)} ${n(b)} 0 1 0 ${n(-2*a)} 0z`;

// A fern's frond, `long` and at its widest twice `wide`. It leaves (left,low) at the angle a from upright, clockwise, and
// bends on by `bend`. Two alike have the same path, which takes little room in the file.
const frond=(p,left,low,a,long,wide,bend,leaf,stem)=>{
  const N=Math.round(9+long**.5),ds=long/N;let d='',s='M0 0',x=0,y=0;p=el('g',{transform:`translate(${left} ${low})`},p);
  for(let i=0;i<N;i++){const f=i/N,h=a+bend*f;x+=Math.sin(h)*ds;y-=Math.cos(h)*ds;s+=`L${n(x)} ${n(y)}`;
    const l=wide*(.45+.55*Math.min(1,(f+.05)/.3))*(1-f)**.72+wide*.05,w=Math.min(l*.2,ds*.5);
    for(const q of[-1,1]){const b=h+q*(1.2-.4*f),c=Math.sin(b),e=-Math.cos(b),to=(u,v)=>n(c*u-e*v)+' '+n(e*u+c*v);
      d+=`M${n(x)} ${n(y)}q${to(l*.35,w*2)} ${to(l,0)}M${n(x)} ${n(y)}q${to(l*.45,-w*1.6)} ${to(l,0)}`}}
  fill(p,d,leaf);line(p,s,stem||leaf,Math.max(.8,long/110))};
// A frond still rolled up, `high`; side is 1 or -1.
const crook=(p,x,y,high,side,color,width=high*.13)=>{let d=`M${n(x)} ${n(y)}q${n(-side*high*.12)} ${n(-high*.4)} ${n(side*high*.02)} ${n(-high*.72)}`,r=high*.25,a=-Math.PI/2,cx=x+side*(high*.02+r),cy=y-high*.72;
  for(let i=0;i<30;i++){a+=.36;r*=.94;d+=`L${n(cx+side*r*Math.sin(a))} ${n(cy-r*Math.cos(a))}`}line(p,d,color,width)};
// Cushions of moss from x0 to x1 on the line f, each about `size` wide; with `up` 0 they hang.
const cushions=(R,x0,x1,f,size,up=1)=>{let d=`M${n(x0)} ${n(f(x0))}`;for(let x=x0;x<x1;){const w=Math.min(size*(.6+R()*.8),x1-x);x+=w;const r=n(w*(.52+R()*.12));d+=`A${r} ${r} 0 0 ${up} ${n(x)} ${n(f(x))}`}return d};
// Its fine shoots
const shoots=(R,count,x0,x1,f,deep,l)=>range(0,count,1).map(()=>{const x=x0+R()*(x1-x0);return`M${n(x)} ${n(f(x)+R()*deep)}l${n((R()-.5)*l)} ${n(-l)}`}).join('');
// Pebbles in a row along y, in four colours
const pebbles=(p,R,x0,x1,y,size)=>{const all=['','','',''];for(let x=x0;x<x1;){const a=size*(.6+R()*.7),b=a*(.62+R()*.2);x+=a;all[R()*4|0]+=oval(x,y+(R()-.5)*size*.5,a,b);x+=a*.8}['#e6dcc4','#b9b3a2','#8f8a80','#d0a98a'].forEach((c,i)=>all[i]&&fill(p,all[i],c))};
const toadstool=(p,x,y,h)=>{const g=el('g',{transform:`translate(${x} ${y}) scale(${h/20})`},p);fill(g,'M-2.5 0C-1.8 -5 -2 -9 -1.8 -12H1.8C2 -9 1.8 -5 2.5 0Z','#f4ead2');
  fill(g,'M-9 -10.5C-9 -17 -4.5 -20 0 -20S9 -17 9 -10.5C5 -9 -5 -9 -9 -10.5Z','#c2472f');fill(g,oval(-4.5,-14,1.5,1.2)+oval(1,-17,1.7,1.2)+oval(4.8,-13,1.5,1.2)+oval(-.5,-12.5,1,.8),'#fbf3e2')};

THEMES.push({
  // 3840 x 2160 from the window's lower right corner. Words lie on it down to 2044; the player covers 2060 to 2148.
  ground(g){
    const R=rng(41);
    // Fronds as a mere shade: far ones, then near ones
    for(const[x,y,a,l,w,b]of[[3900,1500,-1.1,620,150,.5],[3560,2080,-.1,640,140,.55],[2900,2080,.2,560,130,-.6],[2350,2080,-.15,680,150,.7],[1800,2080,.25,600,140,-.7],[1200,2080,-.2,640,150,.6],[600,2080,.1,620,140,.6],[100,2080,.3,600,140,-.6]])frond(g,x,y,a,l,w,b,'#e2eadb');
    for(const[x,y,a,l,w,b]of[[3860,2090,-.35,600,135,-.7],[3240,2080,-.45,430,100,-.7],[3270,2080,.4,400,95,.7],[2660,2080,-.5,420,100,-.6],[2690,2080,.35,460,105,.7],[2060,2080,-.4,460,105,-.7],[2090,2080,.5,400,95,.6],[1480,2080,-.45,430,100,-.7],[1510,2080,.4,430,100,.6],[880,2080,-.4,460,105,-.7],[910,2080,.45,400,95,.7],[330,2080,-.45,420,100,-.6]])frond(g,x,y,a,l,w,b,'#dae5d1');
    // Mossy ground, still pale
    const hill=(y,h,c,p)=>x=>y+h*Math.sin(x/c+p)+h*.4*Math.sin(x/c*2.7+p);
    fill(g,cushions(R,-60,3900,hill(1996,13,190,1),46)+'V2100H-60Z','#d3dfc7');
    fill(g,cushions(R,-60,3900,hill(2024,8,150,4),34)+'V2100H-60Z','#c9d7bb');
    // The layers of soil behind the player, with roots in them, and pebbles at the bottom
    const top=x=>2061+1.5*Math.sin(x/70);
    fill(g,cushions(R,-20,3860,top,20)+'V2170H-20Z',MOSS);line(g,shoots(R,500,0,3840,top,6,5),FRESH,1.2);
    fill(g,'M-20 2071'+range(-20,3861,20).map(x=>`L${x} ${n(2071+2*Math.sin(x/50)+Math.sin(x/17))}`).join('')+'V2170H-20Z',SOIL);
    fill(g,'M0 2112C600 2104 1200 2120 1900 2110S3200 2104 3840 2112V2170H0Z',EARTH);
    line(g,range(4,3840,16).map(x=>`M${x} 2075q${n(R()*10-5)} 14 ${n(R()*10-5)} 26t${n(R()*12-6)} 26`).join(''),ROOT,1,{'stroke-opacity':.7});
    fill(g,'M0 2146H3840V2170H0Z','#241d1a');pebbles(g,R,-6,3850,2154.5,7)},

  // 2600 x 112 from -24: glass, with a garden on its upper edge and a little earth at its foot.
  panel(g){
    const end=(g,right)=>{
      const R=rng(3),frame=(i,q)=>`M1300 ${i}H${n(i+q)}A${q} ${q} 0 0 0 ${i} ${n(i+q)}V${n(88-i-q)}A${q} ${q} 0 0 0 ${n(i+q)} ${88-i}H1300`;
      // A little moss at the foot, below the cover and the times
      fill(g,cushions(R,0,1300,()=>82.5,9)+'V90H0Z',PALE);fill(g,cushions(R,0,1300,()=>85,8)+'V90H0Z',FRESH);
      // The glass: its body, its edge, and light on it
      line(g,frame(2.4,32),'#d3e1cb',4.8);line(g,frame(.6,34),'#8fae86',1.2);line(g,frame(3.6,31),'#ffffff',1.6);line(g,frame(5.4,29),'#bdd0b4',.7);
      // What grows on it: high at the end, and lower and lower up to the middle
      const high=x=>7*Math.min(1,Math.max(0,(x-22)/34))*Math.max(.12,1-Math.max(0,x-(right?150:190))/150),back=x=>1.5-high(x),front=x=>3-high(x)*.5;
      const leaves=right?[[80,-1,54,11,-.8,1],[86,-.5,24,8,-.6,0],[98,1.05,112,12,.8,0],[92,.7,54,11,1.2,1],[228,-.95,52,10,-.8,1],[238,.95,64,10,.9,0]]
        :[[70,-1,46,10,-.8,1],[74,-.35,20,7,-.6,0],[88,1.05,116,12,.8,0],[80,.7,54,11,1.2,1],[262,-.95,54,10,-.8,1],[272,.95,66,10,.9,0]];
      for(const[x,a,l,w,b,near]of leaves)frond(g,x,2,a,l,w,b,near?FRESH:MOSS,DARK);
      fill(g,cushions(R,24,1300,back,13)+'V4H24Z',DARK);
      if(right){crook(g,182,-1,21,-1,MOSS);crook(g,190,-1,15,1,FRESH);crook(g,318,1,14,1,MOSS)}
      else{toadstool(g,206,-1,19);toadstool(g,220,0,12);crook(g,192,-1,14,-1,FRESH)}
      fill(g,cushions(R,20,1300,front,10)+'V4H20Z'+cushions(R,24,1300,()=>3,12,0)+'V2H24Z',MOSS);
      line(g,shoots(R,260,28,330,x=>front(x)+1,4,2.8)+shoots(R,240,330,1300,x=>front(x)+1.5,2.5,2),PALE,.8);line(g,shoots(R,120,28,330,x=>back(x)+1,3,2.8),FRESH,.8)};
    end(g,false);end(flip(g,2600),true)},

  bar(g,w){ // a stem from which leaves open as the song passes; its tip is still rolled up
    const y=x=>Math.sin(x*.052)*2.2+1,soft=v=>(v=clamp(v),v*v*(3-2*v)),d='M'+range(0,w+1,6).map(x=>x+' '+n(y(x))).join('L');
    const cut=el('rect',{x:-4,y:-20,width:0,height:32},el('clipPath',{id:'terrarium-bar'},el('defs',{},g)));
    const at=range(0,22,1).map(i=>{const x=n(10+i*(w-20)/21);return{x,y:n(y(x)),up:i%2?1:-1}});
    line(g,d+at.map(o=>`M${o.x} ${o.y}l4 ${4*o.up}`).join(''),'#bccbb0',3);
    const leaves=at.map(o=>{const s=o.up,e=el('g',{},g);fill(e,`M0 0C1 ${s*8} 7 ${s*13} 14 ${s*13}C15 ${s*6} 9 0 0 0Z`,MOSS);fill(e,`M0 0C1 ${s*8} 7 ${s*13} 14 ${s*13}Z`,FRESH);return{...o,e,long:s<0?1:.72}});
    line(g,d,'#4b7539',3.2,{'clip-path':'url(#terrarium-bar)'});
    const tip=el('g',{},g);crook(tip,0,1,17,-1,GLASS,6);crook(tip,0,1,17,-1,'#9a4526',2.6);
    return t=>{const x=+(w*t).toFixed(2);cut.setAttribute('width',x+4);tip.setAttribute('transform',`translate(${x} ${n(y(x))})`);
      for(const o of leaves)o.e.setAttribute('transform',`translate(${o.x} ${o.y}) scale(${soft((x-o.x)/26)*o.long})`)}},

  fader(g,h){ // a stem on which leaves open as far as a ladybird has walked from its middle
    const m=h/2,soft=v=>(v=clamp(v),v*v*(3-2*v)),x=y=>+(1.4*Math.sin(y/21)).toFixed(1),o={fill:'none','stroke-linecap':'round'};
    let d='',buds='';for(let y=0;y<=h;y+=6)d+=(d?'L':'M')+x(y)+' '+y;
    const c=el('rect',{x:-9,width:18},el('clipPath',{id:'terrarium-fader'},el('defs',{},g))),stem=el('path',{...o,d,stroke:'#bccbb0','stroke-width':3},g),leaves=[];
    for(let i=0;i<12;i++){const far=7+14*(i>>1),up=i%2?1:-1,y=m+up*far,side=(i>>1)%2?1:-1;buds+=`M${x(y)} ${y}l${4*side} ${4*up}`;leaves.push({y,far,up,side})}
    stem.setAttribute('d',d+buds);
    for(const l of leaves){l.e=el('g',{},g);el('path',{d:'M0 0C8 1 14 7 14 14C6 15 0 9 0 0Z',fill:'#5d8a46'},l.e);el('path',{d:'M0 0C8 1 14 7 14 14Z',fill:'#7ea75c'},l.e)}
    el('path',{...o,d,stroke:'#4b7539','stroke-width':3.2,'clip-path':'url(#terrarium-fader)'},g);
    const b=el('g',{},g);el('path',{d:'M-2 -9L-5 -11.5M2 -9L5 -11.5',...o,stroke:'#2b2620','stroke-width':1.2},b);
    el('path',{d:'M0 -10.5C6 -10.5 9 -5 9 0C9 6 5 10 0 10S-9 6 -9 0C-9 -5 -6 -10.5 0 -10.5Z',fill:'#b5391f',stroke:'#f8f9f1','stroke-width':1.4},b);
    el('path',{d:'M-6.2 -5.8C-4.8 -8.8 -2.6 -9.8 0 -9.8S4.8 -8.8 6.2 -5.8C3 -4 -3 -4 -6.2 -5.8Z',fill:'#2b2620'},b);el('path',{d:'M0 -5V9.3',stroke:'#2b2620','stroke-width':1.1},b);
    el('path',{d:'M-4.6 -1.4h.1M4.6 -1.4h.1M-4 4.4h.1M4 4.4h.1',...o,stroke:'#2b2620','stroke-width':3.4},b);
    return t=>{const y=+(h*(1-t)).toFixed(2),up=y>m?1:-1,far=Math.abs(y-m);c.setAttribute('y',Math.min(y,m));c.setAttribute('height',Math.max(.1,far));b.setAttribute('transform',`translate(${x(y)} ${y})`);
      for(const l of leaves)l.e.setAttribute('transform',`translate(${x(l.y)} ${l.y}) scale(${(l.side*soft(l.up==up?(far-l.far)/14:0)*.85).toFixed(3)} ${(l.up*soft(l.up==up?(far-l.far)/14:0)*.85).toFixed(3)})`)}},

  // 1200 x 600 from the window's lower edge: a jar. All but the outer 12 lies under words, and the window may be as
  // high as its screen, so everything at the sides goes on up to `top`.
  float(g){
    const top=-3400;
    el('rect',{x:-20,y:top,width:1240,height:600-top,fill:'#eff4e8'},g);
    const end=(g,right)=>{
      const R=rng(29);
      // Fronds as shades without a line, for lyrics lie on them; the higher the window, the more of them.
      for(let y=right?330:250;y>top;y-=210)frond(g,2,y,.95,150,44,.75,'#e0ead5');
      frond(g,34,560,.12,175,46,.55,'#dbe7cf');frond(g,70,560,.5,120,36,.9,'#d3e1c5');frond(g,26,560,-.12,110,30,.3,'#d3e1c5');
      // Moss: pale where words may lie, green in the last 12
      fill(g,cushions(R,-10,600,x=>541-14*Math.max(0,1-x/170),38)+'V600H-10Z','#d9e5cc');fill(g,cushions(R,-10,600,x=>557,24)+'V600H-10Z','#c9dab7');
      line(g,shoots(R,90,14,600,()=>562,2,4),'#dbe7cd',1.2);
      // The glass, then the green and the soil in it, and what lies outside its round corners
      const wall=(i,q)=>`M${i} ${top}V${600-i-q}A${q} ${q} 0 0 0 ${i+q} ${600-i}H600`;
      line(g,wall(4,16),'#c3d6ba',7);line(g,`M8 ${top}V584`,'#9dba94',.9);line(g,`M4.6 ${top}V578`,'#ffffff',2.2);
      fill(g,cushions(R,9,600,()=>592.5,9)+'V602H9Z',MOSS);line(g,shoots(R,200,12,600,()=>594,2,2),PALE,.8);
      fill(g,'M12 596.5H600V602H12Z',SOIL);pebbles(g,R,16,600,598.6,2.6);
      fill(g,`M-2 ${top}H.5V580A19.5 19.5 0 0 0 20 599.5H600V602H-2Z`,DARK);line(g,wall(.9,19),'#6f9468',1.8)};
    end(g,false);end(flip(g,1200),true)}
});
})();
