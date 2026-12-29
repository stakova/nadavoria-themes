(()=>{
const LIGHT='#ffe9b4',GOLD='#e6c06c',PAPER='#0e1735',SKY='#0a1129',SURFACE='#141e42';
const n=v=>+v.toFixed(1),range=(a,b,step)=>{const l=[];for(let v=a;v<b-.01;v+=step)l.push(n(v));return l};
// So much of a colour over a ground: opaque, so that lines may cross.
const mix=(c,k,on)=>'#'+[1,3,5].map(i=>{const a=parseInt(on.slice(i,i+2),16),b=parseInt(c.slice(i,i+2),16);return Math.round(a+(b-a)*k).toString(16).padStart(2,'0')}).join('');
const gold=(k,on=PAPER)=>mix(GOLD,k,on),blue=k=>mix('#b9c6f0',k,PAPER);
const P=(p,d,a)=>el('path',{d,...a},p);
const line=(p,d,color,width=1,a={})=>P(p,d,{fill:'none',stroke:color,'stroke-width':width,...a});
const fill=(p,d,color,k=1)=>P(p,d,{fill:color,'fill-opacity':k});
const flip=(g,wide)=>el('g',{transform:`translate(${wide} 0) scale(-1 1)`},g);
// A point so far from (x,y), clockwise from the top.
const at=(a,r,x,y)=>n(x+r*Math.sin(a))+' '+n(y-r*Math.cos(a)),TAU=2*Math.PI;
const ring=(x,y,r)=>`M${n(x-r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2*r)} 0z`;
const star=(x,y,r,points=4,inner=.26)=>'M'+range(0,2*points,1).map(i=>at(i*Math.PI/points,i%2?r*inner:r,x,y)).join('L')+'Z';
// A crescent in a disc of radius r.
const crescent=(x,y,r)=>`M${n(x)} ${n(y-r)}A${r} ${r} 0 1 1 ${n(x)} ${n(y+r)}A${n(r*1.2)} ${n(r*1.2)} 0 0 0 ${n(x)} ${n(y-r)}Z`;
// Diamonds and dots in turn along a line.
const beads=(p,x0,x1,y,k,color)=>fill(p,range(x0,x1,13*k).map((x,i)=>i%2?ring(x,y,1.2*k):`M${n(x-5.5*k)} ${y}l${n(5.5*k)} ${n(-2.3*k)}l${n(5.5*k)} ${n(2.3*k)}l${n(-5.5*k)} ${n(2.3*k)}z`).join(''),color);

// Constellations: stars as [x, y, size], and the lines that join them.
const FIGURES={
  bear:[[[0,10,1],[14,3,1],[24,5,1.2],[36,7,.8],[39,16,1],[55,15,1],[57,3,1.3]],'0 1 2 3 4 5 6 3'],
  queen:[[[0,2,1],[9,11,1.1],[17,5,1.3],[27,12,1],[33,1,1]],'0 1 2 3 4'],
  swan:[[[0,8,1.3],[15,8,1],[29,6,.8],[44,4,1],[9,-1,1],[22,17,1]],'0 1 2 3,4 1 5'],
  lyre:[[[0,0,1.4],[6,5,.8],[16,8,.9],[20,17,1],[10,15,.9]],'0 1 2 3 4 1'],
  hunter:[[[0,0,1.4],[38,6,1],[14,45,1],[20,42,1],[26,39,1],[4,82,1],[40,78,1.4]],'0 2 3 4 1 0,2 5 6 4']};
const figure=(p,name,x,y,k,size,lines,stars,width)=>{const[s,joined]=FIGURES[name],q=s.map(([a,b,c])=>[x+a*k,y+b*k,c*size]);
  line(p,joined.split(',').map(l=>'M'+l.split(' ').map(i=>n(q[i][0])+' '+n(q[i][1])).join('L')).join(''),lines,width);
  fill(p,q.map(([a,b,c])=>star(a,b,c)).join(''),stars)};

THEMES.push({
  // 3840 x 2160 from the window's lower right corner. Words lie on it down to 2044; the player covers 2060 to 2148.
  ground(g){
    const R=rng(18),X=3330,Y=1640;
    // The Milky Way: a soft light, wider and fainter at its edge
    [560,430,310,190].forEach(w=>line(g,'M-100 1500C900 900 1900 1900 2700 1500S3500 900 3960 300','#b9c6f0',w,{'stroke-opacity':.018}));
    // Circles and hour lines about the pole, and the ecliptic with its degrees
    line(g,range(110,3700,110).map(r=>ring(X,Y,r)).join(''),blue(.085),.8);
    line(g,range(0,24,1).map(i=>'M'+at(i*TAU/24,i%2?330:110,X,Y)+'L'+at(i*TAU/24,3700,X,Y)).join(''),blue(.07),.7);
    const E=[X-70,Y+40,452];line(g,ring(...E)+ring(E[0],E[1],440),gold(.15),.9);
    line(g,range(0,360,2).map(i=>'M'+at(i*TAU/360,440,E[0],E[1])+'L'+at(i*TAU/360,i%10?445:452,E[0],E[1])).join(''),gold(.14),.8);
    // Small stars, more of them along the light
    const dots=(count,size,color)=>line(g,range(0,count,1).map(()=>`M${n(R()*3840)} ${n(R()*2030)}h.1`).join(''),color,size,{'stroke-linecap':'round'});
    dots(700,1.5,blue(.17));dots(260,2.3,blue(.2));fill(g,range(0,90,1).map(()=>star(R()*3840,R()*2020,5)).join(''),blue(.2));
    for(const[f,x,y,k]of[['bear',3140,1700,5],['queen',3500,1420,4.4],['swan',2750,1330,5],['lyre',3010,1500,4.5],['hunter',2480,1560,3.4],['bear',1700,1250,5],['queen',2060,1700,5],['swan',1100,1600,6],['hunter',700,1250,4],['lyre',3420,1080,6],['queen',300,1750,5]])figure(g,f,x,y,k,8,blue(.17),blue(.2),1.1);
    // The horizon: the rim of a great graduated circle, dark below
    const H=[3170,4400],arc=r=>ring(...H,r);
    fill(g,arc(2440),SKY);line(g,arc(2440)+arc(2434)+arc(2416),gold(.17),1);
    line(g,range(-160,160,1).map(i=>{const a=i*.0042;return'M'+at(a,2416,...H)+'L'+at(a,i%10?i%5?2422:2427:2434,...H)}).join(''),gold(.17),1);
    line(g,range(-16,16,2).map(i=>`M${at(i*.042,2437,...H)}A2437 2437 0 0 1 ${at((i+1)*.042,2437,...H)}`).join(''),gold(.17),5);
    // Behind the player it is night, over the chart's own edge.
    fill(g,'M0 2044H3840V2160H0Z','#070c1f');line(g,'M0 2046H3840',gold(.6,SKY),1);
    line(g,'M0 2154H3840',gold(.8,SKY),.8);beads(g,3,3850,2154,1,GOLD)},

  // 2600 x 112 from -24: a chart in its frame. At both ends a graduated circle rises over the edge, with stars in it.
  panel(g){
    const end=(g,right)=>{
      const X=152,Y=356,r=379;
      const arc=q=>{const a=Math.acos((Y-1)/q);return`M${at(-a,q,X,Y)}A${q} ${q} 0 0 1 ${at(a,q,X,Y)}`};
      line(g,arc(r),SKY,5,{'stroke-opacity':.35});fill(g,arc(r)+'Z',SKY);
      // Its rim: degrees between two lines, every other ten filled
      line(g,range(-9,9,2).map(i=>`M${at(i*.0388,r-2.3,X,Y)}A${r-2.3} ${r-2.3} 0 0 1 ${at((i+1)*.0388,r-2.3,X,Y)}`).join(''),gold(.8,SKY),2.2);
      line(g,range(-45,46,1).map(i=>'M'+at(i*.00776,r-4,X,Y)+'L'+at(i*.00776,r-(i%5?5.5:6.6),X,Y)).join(''),gold(.7,SKY),.6);
      line(g,arc(r),GOLD,1.3);line(g,arc(r-4),GOLD,.7);
      const small=(l,s)=>fill(g,l.map(([x,y])=>star(x,y,s)).join(''),mix(LIGHT,.75,SKY));
      if(right){figure(g,'swan',90,-11.8,.62,3,gold(.7,SKY),LIGHT,.8);figure(g,'lyre',180,-13,.64,2.9,gold(.7,SKY),LIGHT,.8);
        fill(g,crescent(150,-9,6.5),LIGHT);small([[130,-14],[168,-13],[172,-5],[76,-3],[210,-6],[134,-4],[232,-2.5]],1.5)}
      else{figure(g,'bear',88,-13.3,.76,3,gold(.7,SKY),LIGHT,.8);figure(g,'queen',170,-13,.8,3,gold(.7,SKY),LIGHT,.8);
        fill(g,star(152,-10,5.5,8,.38),GOLD);small([[144,-3],[163,-4],[212,-7],[78,-2.5],[100,-2.5],[230,-2.5],[196,-3]],1.5)}
      // Between the circles the edge is strung with beads.
      line(g,'M292 -4.5H1300',gold(.8,SKY),.8);beads(g,299,1300,-4.5,.95,GOLD);fill(g,star(286,-4.5,5.5,8,.38),GOLD);
      // The frame, as on the edge of a map
      const frame=(i,q)=>`M1300 ${i}H${i+q}A${q} ${q} 0 0 0 ${i} ${i+q}V${88-i-q}A${q} ${q} 0 0 0 ${i+q} ${88-i}H1300`;
      line(g,frame(.7,26),GOLD,1.4);line(g,frame(3.7,23),gold(.75,SURFACE),2.4,{'stroke-dasharray':'12 12'});line(g,frame(5.7,21),gold(.7,SURFACE),.7)};
    end(g,false);end(flip(g,2600),true)},

  bar(g,w){ // a graduated line along which a star goes
    const d=range(0,61,1).map(i=>`M${n(i*w/60)} 0v${i%10?i%5?3.5:5:7.5}`).join('')+`M0 0H${w}`;
    line(g,d,'#847f7b',.9);
    const c=el('rect',{x:-1,y:-4,height:14},el('clipPath',{id:'atlas-bar'},el('defs',{},g)));
    line(g,d+`M0 -1.5H${w}`,GOLD,1.6,{'clip-path':'url(#atlas-bar)'});
    const s=P(g,star(0,0,10,8,.38),{fill:'#ffe7ab',stroke:SURFACE,'stroke-width':1.2});
    return t=>{c.setAttribute('width',n(1+w*t));s.setAttribute('transform',`translate(${n(w*t)} -.7)`)}},

  fader(g,h){ // a meridian on which a star rises and sets
    const m=h/2;let d='';for(let i=0;i<=24;i++){const l=i%12?i%3?3.5:5.5:9;d+=`M${-l} ${h*i/24}H${l}`}
    el('path',{d:d+`M0 0V${h}`,stroke:'#847f7b','stroke-width':.9,fill:'none'},g);
    const c=el('rect',{x:-10,width:20},el('clipPath',{id:'atlas-fader'},el('defs',{},g)));
    el('path',{d:d+`M-.8 0V${h}M.8 0V${h}`,stroke:GOLD,'stroke-width':1.6,fill:'none','clip-path':'url(#atlas-fader)'},g);
    el('circle',{cy:m,r:3.2,fill:'#141e42',stroke:GOLD,'stroke-width':1.2},g);
    const s=el('path',{d:star(0,0,12,8,.42),fill:'#ffe7ab',stroke:'#141e42','stroke-width':1.2},g);
    return t=>{const y=+(h*(1-t)).toFixed(2);c.setAttribute('y',Math.min(y,m)-.5);c.setAttribute('height',Math.abs(y-m)+1);s.setAttribute('transform',`translate(0 ${y})`)}},

  // 1200 x 600 from the window's lower edge: a chart in a frame with round corners. All but the outer 12 lies under
  // words, and the window may be as high as its screen, so everything at the sides goes on up to `top`.
  float(g){
    const top=-3400;
    el('rect',{x:-20,y:top,width:1240,height:600-top,fill:PAPER},g);
    const end=(g,right)=>{
      // Sun, moon and stars as shades without a line, for lyrics lie on them; the higher the window, the more of them.
      const shade=gold(.125),pale=gold(.2);
      const sun=(x,y)=>{fill(g,ring(x,y,70),gold(.045));fill(g,star(x,y,66,16,.66),shade);fill(g,ring(x,y,35),PAPER);fill(g,ring(x,y,30),shade)};
      const moon=(x,y)=>{fill(g,ring(x,y,70),gold(.045));fill(g,ring(x,y,52),gold(.07));fill(g,crescent(x+4,y,48),gold(.15));fill(g,star(x-18,y-14,9)+star(x-4,y+18,6),pale)};
      for(let y=470,i=right?1:0;y>top;y-=230,i++){i%2?sun(82,y):moon(82,y);figure(g,['bear','queen','swan','lyre'][i%4],24,y-140,1.9,6,gold(.12),pale,1.2)}
      // Below the lyrics the horizon; its beads are pale, for in a window of one line the words lie on them.
      fill(g,'M0 561H600V600H0Z',SURFACE);line(g,'M0 560.8H600',gold(.2),1);beads(g,6,600,560.8,1,gold(.22));
      // The frame, as on the edge of a map, and night around its corners
      const frame=(i,q)=>`M${i} ${top}V${600-i-q}A${q} ${q} 0 0 0 ${i+q} ${600-i}H600`;
      fill(g,`M-2 ${top}H6.5V578.5A15 15 0 0 0 21.5 593.5H600V602H-2Z`,'#070c1f');
      line(g,frame(6.8,15),GOLD,1.5);line(g,frame(3.7,18),gold(.8),2.6,{'stroke-dasharray':'15 15'});line(g,frame(1.2,20.5),gold(.75),.9)};
    end(g,false);end(flip(g,1200),true)}
});
})();
