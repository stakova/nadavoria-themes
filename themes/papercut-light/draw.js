(()=>{
// Every sheet has one colour; from the page to the deep they step evenly: cream, peach, rose, mauve, aubergine.
const C={page:'#fdf6ea',peach:'#f6d3bf',rose:'#e8b1a8',pink:'#d2929a',mauve:'#ab7089',plum:'#7d5277',deep:'#563c62',dark:'#3d2b4a',
  sun:'#ee7a5f',sunIn:'#f8a986',wall:'#fff4e6',shade:'#ecccb8',red:'#c4483f'};
const n=v=>+v.toFixed(1),pts=a=>a.map(p=>n(p[0])+' '+n(p[1])).join('L');

// Opacity goes into the paint: on the shape itself it would cost a layer.
const P=(p,d,a)=>el('path',{d,...a},p);
const line=(p,d,color,width,opacity=1,a={})=>P(p,d,{fill:'none',stroke:color,'stroke-width':n(width),'stroke-opacity':opacity,'stroke-linejoin':'round',...a});
// One sheet: `edge` is where it was cut, `rest` closes it out of sight. A soft shadow from widening translucent
// strokes falls on what lies below, and light catches the cut.
const sheet=(p,edge,rest,fill,{lift=1,dark=1,cut=.75,thin=1.2}={})=>{
  [[2.5,.1],[5,.07],[8.5,.055],[13,.04],[18,.028],[24,.018]].forEach(([w,o],i)=>line(p,edge,'#3a1a38',w*lift,+(o*dark).toFixed(3),{transform:`translate(0 ${n(.3*i*lift)})`}));
  P(p,edge+rest,{fill});if(cut)line(p,edge,'#fffaf3',thin,cut)};

// Leaning crests from (x,y), each [wide, high, and how much lower the water is behind it]; then those of `calm` up to `end`.
const crests=(x,y,list,end=x,calm=[50,2])=>{let w=x+list.reduce((s,l)=>s+l[0],0);list=[...list];while(w<end-.1){const k=Math.min(calm[0],end-w);list.push([k,calm[1]]);w+=k}return`M${x} ${y}`+list.map(([w,h,d=0])=>`c${n(w*.34)} 0 ${n(w*.56)} ${n(-h*.25)} ${n(w*.7)} ${-h}c${n(-w*.04)} ${n(h*.55)} ${n(w*.08)} ${n(h+d)} ${n(w*.3)} ${n(h+d)}`).join('')};
// Round lobes from point to point, each with its own bulge.
const lobes=a=>'M'+a[0].slice(0,2).join(' ')+a.slice(1).map(([x,y,b=.56],i)=>{const r=n(Math.hypot(x-a[i][0],y-a[i][1])*b);return`A${r} ${r} 0 0 1 ${n(x)} ${n(y)}`}).join('');
// A pine as outline points, standing on (x,y).
const pine=(x,y,h,slim=.24)=>{const w=h*slim,L=[],R=[];for(let i=0;i<4;i++){const a=y-h+h*.22*(i+1),k=w*(.42+.195*i);L.push([x-k,a],[x-k*.52,a-h*.025]);R.push([x+k,a],[x+k*.52,a-h*.025])}
  L.pop();R.pop();return[[x-h*.03,y],[x-h*.03,y-h*.12],...L.reverse(),[x,y-h],...R,[x+h*.03,y-h*.12],[x+h*.03,y]]};
// The line f from x0 to x1, with pines [x,height] cut from the same sheet.
const wood=(f,x0,x1,trees=[],step=8,slim)=>{const a=[];let i=0;for(let x=x0;x<=x1;x+=step){while(i<trees.length&&trees[i][0]<x){const[t,h]=trees[i++];a.push(...pine(t,f(t)+1,h,slim))}if(!trees.some(q=>Math.abs(q[0]-x)<q[1]*.05))a.push([x,f(x)])}return'M'+pts(a)};
// Thin cut lenses that follow the water.
const slits=(p,list,color,opacity)=>P(p,list.map(([x,y,l])=>`M${x} ${y}q${l/2} ${n(-l*.07)} ${l} 0q${-l/2} ${n(-l*.02)} ${-l} 0Z`).join(''),{fill:color,'fill-opacity':opacity});
// Fibres of the paper, very faint.
const fibres=(p,R,k,x0,y0,x1,y1,o=.11)=>{let d='';while(k--){const a=R()*6.3,l=2+R()*4;d+=`M${n(x0+R()*(x1-x0))} ${n(y0+R()*(y1-y0))}q${n(l*Math.cos(a+.5))} ${n(l*Math.sin(a+.5))} ${n(2*l*Math.cos(a))} ${n(2*l*Math.sin(a))}`}line(p,d,'#8a5a3c',.7,o)};
const flip=(g,wide)=>el('g',{transform:`translate(${wide} 0) scale(-1 1)`},g);

// The sun: a pleated rosette under a plain disc.
const sun=(p,x,y,r,k=1)=>{const g=el('g',{transform:`translate(${x} ${y})`},p),N=24,at=(i,q)=>n(q*Math.cos(i*Math.PI/N))+' '+n(q*Math.sin(i*Math.PI/N));let rim='',pleat='';
  for(let i=0;i<N;i++){rim+=(i?'L':'M')+at(2*i,r)+'L'+at(2*i+1,r*.9);pleat+=`M0 0L${at(2*i,r)}L${at(2*i+1,r*.9)}Z`}
  line(g,rim+'Z','#3a1a38',5*k,.1);line(g,rim+'Z','#3a1a38',2.4*k,.14);P(g,rim+'Z',{fill:C.sun});P(g,pleat,{fill:'#7a1c1c','fill-opacity':.14});
  el('circle',{r:n(r*.66),cy:.6,fill:'#5a1024','fill-opacity':.18},g);el('circle',{r:n(r*.6),fill:C.sunIn,stroke:'#fff','stroke-width':.8,'stroke-opacity':.7},g)};
// A lighthouse h high that stands on (x,y).
const lighthouse=(p,x,y,h,c=[C.wall,C.shade,C.red,C.dark],dark=1)=>{const g=el('g',{transform:`translate(${x} ${y}) scale(${h/100})`},p),k=100/h;
  const body='M-13 0L-8 -68H8L13 0Z';[[8,.05],[5,.07],[2.5,.1]].forEach(([w,o])=>line(g,body+'M-9 -86H9L0 -100Z','#3a1a38',w*k,+(o*dark).toFixed(3)));
  P(g,body,{fill:c[0]});P(g,'M-9.6 -46H9.6L11 -27H-11Z',{fill:c[2]});P(g,'M2 -68H8L13 0H3Z',{fill:'#3a1a38','fill-opacity':.1*dark});
  P(g,'M-6 -86H6V-70H-6Z',{fill:c[1]});P(g,'M-11 -72H11V-66H-11ZM-9 -85L0 -100L9 -85Z',{fill:c[2]});P(g,'M-3 0V-11A3 3 0 0 1 3 -11V0Z',{fill:c[3],'fill-opacity':.8})};
const boat=(g,hull,shade,sail,sail2)=>{ // folded paper, about 60 x 58, on the water at 0,0
  P(g,'M-2 -8V-54L-24 -12Z',{fill:sail2});P(g,'M2 -8V-60L27 -12Z',{fill:sail});P(g,'M2 -60L10 -12H2Z',{fill:'#3a2140','fill-opacity':.12});
  P(g,'M-34 -12L0 -4L34 -12L22 10H-20Z',{fill:hull});P(g,'M0 -4L34 -12L22 10H8Z',{fill:shade});line(g,'M-34 -12L0 -4L34 -12','#fff',1.3,.55)};

THEMES.push({
  // 3840 x 2160 from the window's lower right corner. Words lie on it down to 2044; the player covers 2060 to 2148.
  ground(g){
    const wave=(a,b,c,d=0)=>x=>a+b*Math.sin(x/c+d)+b*.4*Math.sin(x/c*2.3+d*2),R=rng(11);
    const trees=(from,to,least,most,gap)=>{const l=[];for(let x=from;x<to;){const h=least+R()*(most-least);x+=h*.3;l.push([n(x),n(h)]);x+=h*.3+R()*gap}return l};
    const hill=(f,t,fill,dark)=>sheet(g,wood(f,-20,3860,t,20),'V2200H-20Z',fill,{lift:1.6,dark,cut:.38});
    // Pines and the lighthouse are only a shade, for lyrics may lie on them.
    const pines=(f,l,fill)=>P(g,l.map(([x,h])=>'M'+pts(pine(x,f(x)+4,h))+'Z').join(''),{fill});
    const far=wave(1520,56,330,.4),mid=wave(1720,44,260,2),near=wave(1858,30,210,4.1),shore=wave(1955,22,170,1);
    hill(far,[],'#f8eee0',.2);
    hill(mid,[],'#f7ead9',.24);
    lighthouse(g,3786,1846,116,['#f9eee0','#f5e6d6','#f3dfcf','#f1dccb'],0);pines(near,[...trees(3390,3500,40,70,40),...trees(3660,3740,46,80,30)],'#f5e5d3');
    hill(near,[],'#f6e6d5',.22);
    pines(shore,[...trees(2560,2660,34,56,40),...trees(3080,3200,36,66,40)],'#f4e1cf');
    hill(shore,[],'#f4e1d0',.22);
    fibres(g,R,420,1900,1000,3840,2030,.07);
    // The sea, as wide as any window
    const sea=(y,w,h,fill,o)=>{const l=[];for(let x=-60;x<3900;){const k=w*(.75+R()*.5);l.push([n(k),n(h*(.65+R()*.5))]);x+=k}sheet(g,crests(-60,y,l),'V2200H-60Z',fill,o)};
    sea(2026,170,13,'#f1d6c5',{dark:.2,cut:.6});
    sea(2063,120,13,C.rose,{dark:.7});sea(2084,130,15,C.pink);sea(2108,118,15,C.mauve);sea(2131,130,15,C.plum);sea(2152,110,12,C.deep)},

  // 2600 x 112 from -24. Sheets behind the player rise over its edge at both ends, others lie at its foot.
  panel(g){
    const end=(g,right)=>{
      const crown=(list,fill,x=24)=>sheet(g,`M.6 60V24A23.4 23.4 0 0 1 24 .6`+crests(x,.6,list).replace(/^M[^c]*/,`H${x}`)+'H1300','V88H0Z',fill,{lift:.55,thin:.9});
      // Further in than any window has its middle, both ends are the same: there they meet without a step.
      if(!right)sun(g,150,0,19);
      crown([...right?[[60,8],[84,17],[84,14]]:[[46,9],[62,18],[50,13],[70,15]],[56,10],[60,7],[52,5],[50,4],[44,2.5],[40,2]],C.peach);
      if(right){const f=x=>-.4-5*Math.exp(-(((x-108)/62)**2));
        lighthouse(g,109,1.5,20.5);
        sheet(g,'M.6 60V24A23.4 23.4 0 0 1 24 .6'+wood(f,30,262,[[60,13],[76,18],[142,19],[157,14]],4,.34).replace('M','L')+'L285 .6H1300','V88H0Z',C.dark,{lift:.45,thin:.7,cut:.55})}
      crown([...right?[[54,7],[66,10],[68,9]]:[[70,14],[54,9],[64,12]],[46,7],[52,6],[48,4],[44,2.5],[36,1.5]],C.pink,28);
      crown([...right?[[44,5],[66,7],[46,5]]:[[52,7],[60,8],[44,5]],[50,4],[44,2.5],[40,1.5]],C.mauve,44);
      // The front sheet; its edge dips where the others show
      sheet(g,'M5.5 88V25C5.5 13 13 6 25 5.5C60 4 92 7.5 128 6S190 2.5 236 3.5S320 .6 380 .6H1300','V88Z',C.page,{lift:.6,cut:1});
      const foot=(y,list,fill,calm)=>sheet(g,crests(-6,y,list,1300,calm),'V96H-6Z',fill,{lift:.35,thin:.9});
      // Under the cover, the title and the times they lie low; only the last 125 at the right end are free of these.
      foot(80.5,right?[[62,9],[56,6]]:[],C.peach,[48,1.4]);
      foot(83,right?[[46,7],[60,6]]:[],C.rose,[54,1.4]);
      foot(85.5,right?[[58,5],[52,4]]:[],C.mauve,[56,1.2]);
      line(g,'M24 .7A23.3 23.3 0 0 0 .7 24V64A23.3 23.3 0 0 0 24 87.300H1300','#fffaf3',1.3,.8)};
    end(g,false);end(flip(g,2600),true)},

  bar(g,w){ // a strip of waves is laid behind the little boat
    const d=(()=>{let s='M0 6V1';for(let i=0;i<w/20;i++)s+='c7 0 11.5 -1.5 14 -5c-.6 2.800 1.400 5 6 5';return s+'V6Z'})();
    const c=el('rect',{x:0,y:-20,height:32},el('clipPath',{id:'papercut-bar'},el('defs',{},g)));
    P(g,d,{fill:'#e3c3b1'});P(g,d,{fill:'#a5321f','clip-path':'url(#papercut-bar)'});
    const b=el('g',{},g),s=el('g',{transform:'scale(.27)'},b);boat(s,'#a5321f','#7d2118','#35253d','#8a6a78');
    return t=>{const x=+(w*t).toFixed(2);c.setAttribute('width',x);b.setAttribute('transform',`translate(${x} 0)`)}},

  fader(g,h){ // a slit in the sheet, in which the sun rises and sets and leaves a wave behind
    const m=h/2,c=el('rect',{x:-9,width:18},el('clipPath',{id:'papercut-fader'},el('defs',{},g)));
    let wave=`M0 -7`;for(let y=-7;y<h+7;y+=14)wave+='c4 2.4 4 4.6 0 7c-4 2.4 -4 4.6 0 7';
    const slit=`M-4.5 0a4.5 4.5 0 0 1 9 0V${h}a4.5 4.5 0 0 1 -9 0Z`;
    el('path',{d:slit,fill:'#e3c3b1'},g);el('path',{d:`M-4.5 ${h}V0a4.5 4.5 0 0 1 9 0`,fill:'none',stroke:'#3a1a38','stroke-opacity':.22,'stroke-width':1.2},g);
    el('path',{d:`M4.5 0V${h}a4.5 4.5 0 0 1 -9 0`,fill:'none',stroke:'#fffaf3','stroke-width':1.2},g);el('path',{d:`M-9 ${m}h18`,stroke:'#7d2118','stroke-opacity':.5,'stroke-width':1.2},g);
    el('path',{d:wave,fill:'none',stroke:'#a5321f','stroke-width':4,'clip-path':'url(#papercut-fader)'},g);
    const sun=el('g',{},g),at=(i,r)=>(r*Math.cos(i*Math.PI/16)).toFixed(1)+' '+(r*Math.sin(i*Math.PI/16)).toFixed(1);
    let rim='',pleat='';for(let i=0;i<32;i+=2){rim+=(i?'L':'M')+at(i,11.5)+'L'+at(i+1,9.8);pleat+=`M0 0L${at(i,11.5)}L${at(i+1,9.8)}Z`}
    [[5,.1],[2.4,.14]].forEach(([w,o])=>el('path',{d:rim+'Z',fill:'none',stroke:'#3a1a38','stroke-opacity':o,'stroke-width':w},sun));
    el('path',{d:rim+'Z',fill:'#ee7a5f'},sun);el('path',{d:pleat,fill:'#7a1c1c','fill-opacity':.16},sun);
    el('circle',{r:7,cy:.6,fill:'#5a1024','fill-opacity':.18},sun);el('circle',{r:6.4,fill:'#f8a986',stroke:'#fff','stroke-width':.8,'stroke-opacity':.7},sun);
    return t=>{const y=+(h*(1-t)).toFixed(2);c.setAttribute('y',Math.min(y,m));c.setAttribute('height',Math.max(.1,Math.abs(y-m)));sun.setAttribute('transform',`translate(0 ${y})`)}},

  // 1200 x 600 from the window's lower edge: a paper theatre. All but the outer 12 lies under words.
  float(g){
    // The window may be as high as its screen; this is enough for a 4K one on end. Above what most windows show
    // everything goes on up to here from `y`, in steps that grow from `step` to `most`.
    const top=-3400,rise=(y,step,most)=>{const l=[];while(y>top){y-=step=Math.min(most,step*1.12);l.unshift(n(y))}return l};
    const end=(g,right)=>{
      // Clouds at the sides, wider the higher the window: light paper before a rosy sky, without a cut, for lyrics lie on them.
      const bank=(k,from,big,fill)=>{const wide=y=>k(Math.max(y,180)),a=[...rise(from,big,190).map((y,i)=>[n(wide(y)+i%3*9-9),y,.6]),[wide(from),from,.6]];let y=from,i=0;
        while(y<610){y+=big*(.8+.45*((i++*.618)%1))*(1.15-y/1400);a.push([wide(y),n(y),.6])}
        P(g,lobes(a)+`V640H-20V${top}Z`,{fill})};
      bank(y=>n(20+(600-y)*(right?.27:.2)),-40,66,'#fcf0e5');
      bank(y=>n(8+(600-y)*(right?.17:.12)),-60,54,'#fffaf4');
      // The sea. Lyrics end at 554 at the lowest and the song's name lies from 567 to 581: cuts run only between
      // and below them, and the far waves, on which lyrics may lie, have none.
      const far=(y,list,fill,calm)=>P(g,crests(-20,y,list,600,calm)+'V640H-20Z',{fill});
      far(541,[[88,14],[118,20],[96,13],[104,16]],'#f7dfd2',[92,10]);
      far(553,[[64,11],[98,15],[82,10],[90,12]],'#f6d9ca',[84,8]);
      const foot=(y,list,fill,calm,dark)=>sheet(g,crests(-20,y,list,600,calm),'V640H-20Z',fill,{lift:.4,dark,cut:.95});
      foot(562.5,[[80,7],[104,8],[72,6],[92,7.5],[76,5.5]],'#f6d6c6',[84,5],.35);
      foot(567,[[40,3.5],[80,6],[98,6],[66,5]],'#f4d1c1',[78,4],.2);
      // The frame, three sheets deep; at the foot it goes on as sea. Words begin 16 from the sides.
      // Longer lobes are flatter, so that all stand out as far.
      const frame=(x,y,big,shift,fill,list,calm,dark=1.3)=>{const from=-30-shift,up=[...rise(from,big,64),from],a=up.map((v,i)=>[x,v,i?(v-up[i-1])/61+3.8/(v-up[i-1]):0]);
        for(let v=from+big;v<y-6;v+=big)a.push([x,n(v),.62]);
        sheet(g,lobes(a)+`L${x} ${y}`+crests(x,y,list,600,calm).replace(/^M[^c]*/,''),`V640H-20V${top}Z`,fill,{lift:.16,dark,cut:.9,thin:.9})};
      frame(6,586.5,31,0,'#f2c9b6',[[52,4],[70,4.5],[48,3.5],[64,4]],[58,3],.4);
      frame(2.5,593.5,30,14,C.pink,[[60,4],[74,4.5],[56,3.5],[68,4]],[64,3]);
      frame(-1.5,598.5,30,23,C.mauve,[[50,4],[66,4.5],[58,4],[70,3.5]],[60,3])};
    P(g,`M0 ${top}H1200V600H0Z`,{fill:'#f9e9dc'});
    end(g,false);end(flip(g,1200),true)}
})})();
