(()=>{
// Waxed and dyed cloth: indigo first, then the browns of soga. A cream line is where wax kept the dye out.
const CLOTH='#f4ead3',WAX='#faf2e0',LINE='#8a5526',INDIGO='#33588c',DEEP='#1c3157',SKY='#7393b5',SOGA='#a5622a',TAN='#c8924f',DARK='#3a241a';
const n=v=>+v.toFixed(1),range=(a,b,step)=>{const l=[];for(let v=a;v<b;v+=step)l.push(n(v));return l};
const P=(p,d,a)=>el('path',{d,...a},p);
const line=(p,d,color,width,a={})=>P(p,d,{fill:'none',stroke:color,'stroke-width':width,'stroke-linejoin':'round',...a});
const band=(p,y,h,fill,x=-20,w=4000)=>el('rect',{x,y,width:w,height:h,fill},p);
// Dots of wax along a line, as far apart as `gap`.
const dots=(p,d,color,size,gap)=>line(p,d,color,size,{'stroke-linecap':'round','stroke-dasharray':`.1 ${gap}`});
const flip=(g,wide)=>el('g',{transform:`translate(${wide} 0) scale(-1 1)`},g);

// Kawung: four petals from the middle of a flower along the diagonals, h to each side. In steps from where it begins.
const petals=(h,fat)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>{const a=h*.09,l=h*.82,q=(u,v)=>n(x*u*l-x*v*fat)+' '+n(y*u*l+y*v*fat);
  return`m${n(x*a)} ${n(y*a)}c${q(.1,1)} ${q(.72,1.25)} ${q(1,0)}c${[[-.28,-1.25],[-.9,-1],[-1,0]].map(([u,v])=>q(u,v)).join(' ')}zm${n(-x*a)} ${n(-y*a)}`}).join('');
const seeds=h=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>`m${n(x*h*.34)} ${n(y*h*.34)}l${n(x*h*.3)} ${n(y*h*.3)}m${n(-x*h*.64)} ${n(-y*h*.64)}`).join('');
const at=(list,d)=>list.map(([x,y])=>`M${n(x)} ${n(y)}`+d).join('');
// Tumpal: a row of teeth on the line y, each `wide` and `high`, `inset` smaller than its place.
const teeth=(x0,x1,y,wide,high,inset=0)=>range(x0,x1,wide).map(x=>`M${n(x+inset)} ${y}L${n(x+wide/2)} ${n(y-high*(1-2*inset/wide))}L${n(x+wide-inset)} ${y}Z`).join('');

// Parang: blades that lean one way, each bent like an S, along a band from x0 to x1 about the line y.
const parang=(p,x0,x1,y,k)=>{
  const middle=[[-25,12],[-27,19],[-22,24],[-14,22],[-8,14],[-3,5],[3,-5],[8,-14],[14,-22],[22,-24],[27,-19],[25,-12]].map(q=>q.map(v=>v*k));
  const side=s=>middle.map(([x,y],i)=>{const a=middle[Math.max(0,i-1)],b=middle[Math.min(11,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),w=s*k*(2.6+5*Math.sin(Math.PI*clamp(i/11,.02,.98))**1.5);return[x-(b[1]-a[1])/l*w,y+(b[0]-a[0])/l*w]});
  const round=[...side(1),...side(-1).reverse()];let x=0,y1=0,blade='';
  const go=(a,b)=>{const s=n(a-x)+' '+n(b-y1);x=n(a);y1=n(b);return s};
  round.forEach((q,i)=>{const z=round[(i+1)%24],mx=(q[0]+z[0])/2,my=(q[1]+z[1])/2;if(!i)blade='m'+go((round[23][0]+q[0])/2,(round[23][1]+q[1])/2);const c=n(q[0]-x)+' '+n(q[1]-y1);blade+='q'+c+' '+go(mx,my)});
  const xs=range(x0,x1,30*k).map(x=>[x,y]);
  P(p,at(xs,blade+'z'),{fill:TAN,stroke:WAX,'stroke-width':1.1,'stroke-linejoin':'round'});
  line(p,at(xs,`m${n(-13*k)} ${n(20*k)}q${n(8*k)} ${n(-6*k)} ${n(13*k)} ${n(-20*k)}t${n(13*k)} ${n(-20*k)}`),'#6d3d1c',.8);
  for(const s of[-1,1])P(p,at(xs.map(([x])=>[x+(s<0?4:-4)*k,y+s*21*k]),`m${n(-4.4*k)} 0l${n(4.4*k)} ${n(-4.4*k)}l${n(4.4*k)} ${n(4.4*k)}l${n(-4.4*k)} ${n(4.4*k)}z`),{fill:SKY})};

// Where old wax broke, indigo ran in: a crooked line about the height y from x0 to x1, with a finer one off it here and there.
const crack=(R,x0,x1,y)=>{let d='',a=y,side=1;for(let x=x0;x<x1;x+=5+R()*7){const b=y+(R()-.5)*5;d+=d?`L${n(x)} ${n(a=b)}`:`M${n(x)} ${n(a=b)}`;
  if(R()<.42){side=-side;const u=(R()-.3)*7,v=side*(3+R()*3);d+=`l${n(u)} ${n(v)}l${n(u*.2+2)} ${n(v*.6)}M${n(x)} ${n(a)}`}}return d};

THEMES.push({
  // 3840 x 2160 from the window's lower right corner. Words lie on it down to 2044; the player covers 2060 to 2148.
  ground(g){
    // The cloth has taken up more dye the nearer it is to the corner.
    const dye=el('linearGradient',{id:'batik-dye',gradientUnits:'userSpaceOnUse',x1:2700,y1:700,x2:3700,y2:2100},el('defs',{},g));
    [[0,'#f2e7cf'],[.42,'#eae2cc'],[.62,'#e9e0c9'],[1,'#eddcbc']].forEach(([o,c])=>el('stop',{offset:o,'stop-color':c},dye));
    band(g,-20,2080,'url(#batik-dye)');
    const H=44,all=[],gaps=[];for(let y=2040-H*47;y<2044;y+=H)for(let x=3840-H*88;x<3880;x+=H){const c=Math.round((3840-x)/H),r=Math.round((2040-y)/H);if(!(c%2||r%2))all.push([x,y]);else if((c+r)%2)gaps.push([x,y])}
    P(g,at(all,petals(H,8.5)),{fill:'#f3e9d2'});
    line(g,at(all,seeds(H)),'#e8dabd',1.6,{'stroke-linecap':'round'});
    line(g,at(gaps,'m-6 0h12m-6 -6v12'),'#f3e8d1',1.4);
    // A tumpal border, a shade only where words may lie.
    P(g,teeth(-120,3840,2046,120,150),{fill:'#f0e4ca'});P(g,teeth(-120,3840,2046,120,150,9),{fill:'#e3d1ad'});P(g,teeth(-120,3840,2046,120,150,24),{fill:'#dad6c4'});
    P(g,at(range(-60,3840,120).map(x=>[x,1996]),'m0 -34c10 12 10 24 0 34c-10 -10 -10 -22 0 -34zm-4 40c-12 0 -20 -6 -22 -16c12 0 20 6 22 16zm8 0c12 0 20 -6 22 -16c-12 0 -20 6 -22 16z'),{fill:'#eee2c8'});
    // Behind the player it is dyed through.
    band(g,2044,120,DEEP);
    for(const y of[2050,2153.5]){band(g,y-4.5,9,DARK);line(g,`M-20 ${y-4.5}H3860M-20 ${y+4.5}H3860`,TAN,1);dots(g,`M3836 ${y}H-20`,WAX,3,8)}
    P(g,at(range(20,3840,40).flatMap(x=>[2080,2120].map(y=>[x,y])),petals(20,4)),{fill:TAN})},

  // 2600 x 112 from -24. The border lies over the upper edge, a row of teeth at the foot.
  panel(g){
    const end=(g,right)=>{
      const R=rng(5);
      // Cracks only where nothing is written: over and under the volume.
      if(right)line(g,crack(R,5,135,70.5)+crack(R,5,150,15),INDIGO,.7,{'stroke-opacity':.45});
      // The shadow of the border on the cloth
      [[3,.12],[7,.07],[12,.04]].forEach(([w,o])=>line(g,'M0 6.5H1300',DARK,w,{'stroke-opacity':o}));
      P(g,teeth(8,1310,-15.5,12.6,8),{fill:SOGA});P(g,teeth(8,1310,-15.5,12.6,8,3),{fill:WAX});
      P(g,'M8 1V-14Q8 -16.5 10.5 -16.5H1300V1Z',{fill:DEEP});band(g,0,6.5,DEEP,0,1300);
      parang(g,16,1300,-5,.36);
      for(const y of[-15,5])line(g,`M${y<0?9:0} ${y}H1300`,WAX,3);
      for(const y of[-15,5])dots(g,`M${y<0?13:4} ${y}H1300`,SOGA,1.5,4.2);
      line(g,'M0 7H1300',SOGA,.9);
      // The foot, below the cover and the times
      line(g,'M0 78.5H1300',SOGA,.9);P(g,teeth(0,1300,88.5,12,8.5),{fill:DEEP});P(g,teeth(0,1300,88.5,12,8.5,3.3),{fill:TAN});
      dots(g,'M0 81.2H1300',LINE,1.3,12);
      line(g,'M4.5 12V76',SOGA,1,{'stroke-dasharray':'4 3'})};
    end(g,false);end(flip(g,2600),true)},

  bar(g,w){ // a cotton thread that takes up the indigo
    const y=x=>1.3*Math.sin(x/23)+.7*Math.sin(x/9.7+1),d='M'+range(0,w+1,6).map(x=>x+' '+n(y(x))).join('L'),ply=range(3,w-2,6).map(x=>`M${x-1.5} ${n(y(x)+2.2)}l3.5 -4.4`).join('');
    const thread=(p,dark,light,twist)=>{line(p,d,dark,6.5,{'stroke-linecap':'round'});line(p,d,light,4,{'stroke-linecap':'round'});line(p,ply,twist,.9)};
    thread(g,'#8b6a44','#f0e2c4','#a98a60');
    const r=el('rect',{x:-6,y:-20,height:32,width:6},el('clipPath',{id:'batik-thread'},el('defs',{},g)));
    thread(el('g',{'clip-path':'url(#batik-thread)'},g),DEEP,INDIGO,'#a9c0d8');
    const bead=P(g,'M0 -10C2 -5 5.5 -3 5.5 1.2A5.5 5.5 0 0 1 -5.5 1.2C-5.5 -3 -2 -5 0 -10Z',{fill:DEEP,stroke:WAX,'stroke-width':1.5});
    return t=>{const x=n(w*t);r.setAttribute('width',6+x);bead.setAttribute('transform',`translate(${x} ${n(y(x))})`)}},

  fader(g,h){ // a hanging thread: from its middle it takes up the indigo as far as the kawung goes
    const m=h/2,x=y=>+(.9*Math.sin(y/19)).toFixed(1),o={fill:'none','stroke-linecap':'round'};
    let d='',ply='';for(let y=0;y<=h;y+=6){d+=(d?'L':'M')+x(y)+' '+y;if(y)ply+=`M${(x(y)-2.2).toFixed(1)} ${y-1.5}l4.4 -3`}
    const thread=(p,dark,light,twist)=>{el('path',{...o,d,stroke:dark,'stroke-width':6.5},p);el('path',{...o,d,stroke:light,'stroke-width':4},p);el('path',{d:ply,stroke:twist,'stroke-width':.9},p)};
    thread(g,'#8b6a44','#f0e2c4','#a98a60');
    const c=el('rect',{x:-9,width:18},el('clipPath',{id:'batik-fader'},el('defs',{},g)));
    thread(el('g',{'clip-path':'url(#batik-fader)'},g),DEEP,INDIGO,'#a9c0d8');
    el('path',{d:`M-9 ${m}h5M4 ${m}h5`,stroke:SOGA,'stroke-width':1.5},g);
    const k=el('g',{},g),four=f=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>f((u,v)=>a*u+' '+b*v)).join('');
    el('circle',{r:11,fill:DEEP,stroke:'#faf2e0','stroke-width':1.6},k);
    el('path',{d:four(q=>`M${q(1.4,1.4)}C${q(1.6,5)} ${q(4,7.8)} ${q(6.7,6.7)}C${q(7.8,4)} ${q(5,1.6)} ${q(1.4,1.4)}Z`),fill:'#faf2e0'},k);
    el('path',{d:four(q=>`M${q(3.2,3.2)}L${q(5.2,5.2)}`),stroke:SOGA,'stroke-width':1.2,'stroke-linecap':'round'},k);
    return t=>{const y=+(h*(1-t)).toFixed(2);c.setAttribute('y',Math.min(y,m));c.setAttribute('height',Math.max(.1,Math.abs(y-m)));k.setAttribute('transform',`translate(${x(y)} ${y})`)}},

  // 1200 x 600 from the window's lower edge: a hemmed cloth. All but the outer 12 lies under words, and the window
  // may be as high as its screen, so the sides go on up to `top`.
  float(g){
    const top=-3400;
    band(g,top,4000,CLOTH);
    const end=g=>{
      // Kawung, paler the further in
      [['#e5d3ad',0],['#ead9b9',1],['#eee1c5',2]].forEach(([fill,c])=>P(g,at(range(170,3900,44).map(y=>[34+44*c,600-y]),petals(22,4.8)),{fill}));
      // A shade of tumpal, on which the last lines lie
      P(g,teeth(-38,600,562,76,104),{fill:'#eadab8'});P(g,teeth(-38,600,562,76,104,9),{fill:'#f3e8d0'});P(g,teeth(-38,600,562,76,104,17),{fill:'#dcd6c4'});
      band(g,559,30,'#eddcb8',-20,620);
      // Between the lyrics and the song's name; in a window of one line the words lie on it, so it is pale.
      band(g,556,8,WAX,-20,620);line(g,'M10 556.2H600M10 563.6H600','#dcc897',1.2);dots(g,'M16 559.9H600','#dcc897',2.8,7);
      // The hem
      band(g,top,4000,DEEP,-2,10.5);
      P(g,range(top,600,9).map(y=>`M.8 ${n(y)}l6.4 -7v4.6l-6.4 7z`).join(''),{fill:TAN});
      line(g,`M9.2 ${top}V600`,WAX,1.5);line(g,`M10.8 ${top}V600`,SOGA,1.2);
      P(g,teeth(-6,600,594.5,10,6.5),{fill:DEEP});P(g,teeth(-6,600,594.5,10,6.5,2.7),{fill:TAN});
      band(g,594,6,DEEP,-2,602);line(g,'M0 594.5H600',WAX,1);dots(g,'M6 597.6H600',TAN,2.4,6);
      band(g,588,13,DARK,-2,14);P(g,'M5.5 594'+petals(6,1.9),{fill:WAX})};
    end(g);end(flip(g,1200))}
})})();
