(()=>{
const GROUND='#123b66',SURFACE='#0c2a4c',DEEP='#0a2341',WHITE='#f1f7fc',PALE='#a9cdea',YELLOW='#f4d06a';
const n=v=>+v.toFixed(1),range=(a,b,step)=>{const l=[];for(let v=a;v<b-.01;v+=step)l.push(n(v));return l};
// Pale ink, k of it, over a ground: opaque, so that lines may cross.
const tint=(k,on=GROUND)=>'#'+[1,3,5].map(i=>{const a=parseInt(on.slice(i,i+2),16),b=parseInt(PALE.slice(i,i+2),16);return Math.round(a+(b-a)*k).toString(16).padStart(2,'0')}).join('');
const P=(p,d,a)=>el('path',{d,...a},p);
const line=(p,d,color,width=1,a={})=>P(p,d,{fill:'none',stroke:color,'stroke-width':width,...a});
const fill=(p,d,color)=>P(p,d,{fill:color});
const box=(x,y,w,h)=>`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`,ring=(x,y,r)=>`M${n(x-r)} ${n(y)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
const flip=(g,wide)=>el('g',{transform:`translate(${wide} 0) scale(-1 1)`},g);

// Upright single-stroke lettering in the manner of ISO 3098, as the heavy Blueprint has it: [width, strokes], ten units high.
const GLYPHS={A:[7,'M0 10L3.5 0L7 10M1.2 6.7L5.8 6.7'],B:[6,'M3.5 4.8L0 4.8M0 0L0 10L3.5 10Q6 10 6 7.4Q6 4.8 3.5 4.8Q5.6 4.8 5.6 2.4Q5.6 0 3.5 0Z'],
C:[6,'M6 2.5Q5.5 0 3 0Q0 0 0 3L0 7Q0 10 3 10Q5.5 10 6 7.5'],D:[6,'M0 0L0 10L2.5 10Q6 10 6 6.5L6 3.5Q6 0 2.5 0Z'],E:[5,'M5 0L0 0L0 10L5 10M0 4.8L4 4.8'],F:[5,'M5 0L0 0L0 10M0 4.8L4 4.8'],
G:[6,'M6 2.5Q5.5 0 3 0Q0 0 0 3L0 7Q0 10 3 10Q6 10 6 7L6 5.3L3.5 5.3'],H:[6,'M0 0L0 10M6 0L6 10M0 4.8L6 4.8'],J:[4,'M4 0L4 7Q4 10 1.6 10Q.4 10 0 9.4'],K:[6,'M0 0L0 10M6 0L0 6M2.2 4L6 10'],L:[5,'M0 0L0 10L5 10'],
N:[6,'M0 10L0 0L6 10L6 0'],R:[6,'M0 10L0 0L3.3 0Q6 0 6 2.8Q6 5.6 3.3 5.6L0 5.6M3 5.6L6 10'],S:[6,'M5.8 2.2Q5.4 0 3 0Q.2 0 .2 2.5Q.2 4.4 3 4.9Q6 5.4 6 7.5Q6 10 3 10Q.4 10 0 7.6'],T:[6,'M0 0L6 0M3 0L3 10'],W:[9,'M0 0L2.2 10L4.5 2L6.8 10L9 0'],
0:[5.2,'M2.6 0Q5.2 0 5.2 2.8L5.2 7.2Q5.2 10 2.6 10Q0 10 0 7.2L0 2.8Q0 0 2.6 0Z'],1:[2.6,'M0 2.4L2.6 0L2.6 10'],2:[5.2,'M.2 2.6Q.3 0 2.7 0Q5 0 5 2.6Q5 4.2 3.6 5.8L0 10L5.2 10'],
3:[5.2,'M.2 0L5 0L2.4 3.9Q5.2 3.9 5.2 6.9Q5.2 10 2.5 10Q.4 10 0 8'],4:[5.6,'M3.6 0L0 7.4L5.6 7.4M4.2 4.8L4.2 10'],5:[5.2,'M4.8 0L.7 0L.3 4.6Q1.2 3.9 2.6 3.9Q5.2 3.9 5.2 6.9Q5.2 10 2.5 10Q.5 10 0 8.2'],
6:[5.2,'M4.2 0Q0 4 0 7Q0 10 2.6 10Q5.2 10 5.2 7Q5.2 4.2 2.6 4.2Q.9 4.2 .2 5.8'],7:[5.2,'M0 0L5.2 0L1.8 10'],8:[5.2,'M2.6 4.6Q.3 4.6 .3 2.3Q.3 0 2.6 0Q4.9 0 4.9 2.3Q4.9 4.6 2.6 4.6Q0 4.6 0 7.3Q0 10 2.6 10Q5.2 10 5.2 7.3Q5.2 4.6 2.6 4.6Z'],
9:[5.2,'M1 10Q5.2 6 5.2 3Q5.2 0 2.6 0Q0 0 0 3Q0 5.8 2.6 5.8Q4.3 5.8 5 4.2'],':':[1.4,'M.7 3L.7 3.6M.7 9.2L.7 9.8']};
// A word as one path, (x, y) the middle of its base line; `back` writes it so that it can be read in a mirrored drawing.
const letters=(x,y,s,size,back)=>{const z=size/10,all=[...String(s)],long=all.reduce((w,c)=>w+GLYPHS[c][0]+2.1,-2.1);let w=-long/2;
  return all.map(c=>{const[adv,g]=GLYPHS[c],d=g.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,a,b)=>n(x+(back?-1:1)*(+a+w)*z)+' '+n(y+(b-10)*z));w+=adv+2.1;return d}).join('')};

// A wheel of `z` teeth about (x,y), turned by so much of a tooth.
const gear=(x,y,r,z,h,turn)=>'M'+range(0,z,1).flatMap(i=>[[-.29,-h],[-.17,h],[.17,h],[.29,-h]].map(([a,o])=>{const f=(i+a+turn)/z*2*Math.PI;return n(x+(r+o)*Math.cos(f))+' '+n(y+(r+o)*Math.sin(f))})).join('L')+'Z';

// The heavy theme's gramophone from the side, about 100 wide and 118 high, standing on (0,0): the case, then the horn.
const CASE='M-46 0V-5H-42V-32H-46V-37H28V-32H24V-5H28V0Z',HORN='M20 -52C8 -58 -8 -66 -22 -78C-36 -90 -44 -102 -47 -118C-55 -112 -62 -104 -66 -94C-70 -84 -71 -76 -69 -68C-52 -68 -34 -64 -16 -58C-2 -53 8 -49 18 -45Z';
const gramophone=(p,x,y,k,ink,paper,width)=>{const g=el('g',{transform:`translate(${x} ${y}) scale(${k})`},p),w=n(width/k),l=(d,c=1)=>line(g,d,ink,n(w*c),{'stroke-linejoin':'round'});
  P(g,CASE,{fill:paper});P(g,HORN,{fill:paper});l(CASE+'M-42 -5H24M-42 -32H24');l(HORN);l('M20 -52C32 -54 34 -46 33 -38M18 -45C25 -46 27 -44 26 -37M-32 -41H6M-32 -41V-43H6V-41M26 -42L2 -47');};

THEMES.push({
  // 3840 x 2160 from the window's lower right corner. Words lie on it down to 2044; the player covers 2060 to 2148.
  ground(g){
    const l=(d,k,w)=>line(g,d,tint(k),w);
    // Drafting paper in tens and fifties
    const ruled=(step,skip)=>range(0,3840,step).filter(x=>x%50||!skip).map(x=>`M${x} 0V2044`).join('')+range(4,2044,step).filter(y=>(y-4)%50||!skip).map(y=>`M0 ${y}H3840`).join('');
    l(ruled(10,true),.045,.5);l(ruled(50),.1,.7);
    // The front of a concert hall, as wide as any window: steps, an arcade, a row of windows, a cornice, an attic.
    const BAY=130,bays=range(-20,3840,BAY),each=d=>bays.map(x=>`M${x} 2040`+d).join(''),lines=(...ys)=>ys.map(y=>`M0 ${y}H3840`).join('');
    fill(g,'M0 1746H3840V2044H0Z',tint(.045));
    l(lines(2040,2034,1902,1896,1890,1772,1766,1758,1752,1746),.16,.9);
    l(each('m10 -6v-132h16v132m-19 0h22m-22 -126h22m-22 114h22'),.17,.9);
    l(each('m36 -6v-78a39 39 0 0 1 78 0v78m-70 0v-78a31 31 0 0 1 62 0v78m-31 -109v-8m-31 39h62m-31 -31v101m-31 -40h62'),.165,.9);
    l(each('m47 -152v-88h56v88zm-5 -92h66l-33 -16zm33 4v88m-28 -52h56m-61 56h66'),.16,.9);
    l(each('m10 -150v-118h16v118m-19 -112h22'),.17,.8);
    l(range(2,3840,10).map(x=>`M${x} 1766v-8`).join(''),.17,3);
    // Its middle part, higher than the rest, with a dome
    const X=3420;fill(g,`M${X-195} 1746V1700H${X-150}V1690A150 128 0 0 1 ${X+150} 1690V1700H${X+195}V1746Z`,tint(.045));
    l(`M${X-195} 1746V1700H${X+195}V1746M${X-150} 1700V1690H${X+150}V1700M${X-150} 1690A150 128 0 0 1 ${X+150} 1690M${X-100} 1690Q${X-92} 1604 ${X} 1562Q${X+92} 1604 ${X+100} 1690M${X-46} 1690Q${X-42} 1608 ${X} 1562Q${X+42} 1608 ${X+46} 1690M${X} 1562V1690M${X-14} 1562V1530H${X+14}V1562M${X-19} 1530H${X+19}L${X} 1510ZM${X} 1510V1476`,.16,.9);
    l(range(X-180,X+190,24).map(x=>box(x,1712,12,24)).join(''),.17,.8);
    // Its axis, its height and its bays, measured
    line(g,`M${X} 1440V2040M0 1690H${X-210}`,tint(.16),.8,{'stroke-dasharray':'22 4 4 4'});
    l(`M${X+214} 1476H${X+290}M${X+280} 1476V2040M${X+214} 1746H${X+290}`,.2,.8);
    fill(g,[1476,1746,2040].map((y,i)=>i<2?`M${X+280} ${y}l-3 11h6z`:`M${X+280} ${y}l-3 -11h6z`).join(''),tint(.24));
    // Behind the player the foundation, cut: hatched earth between strong lines.
    fill(g,'M0 2044H3840V2160H0Z',DEEP);line(g,'M0 2048H3840',tint(.75),1.6);line(g,'M0 2053H3840',tint(.4),.8);
    line(g,range(-120,3840,7).map(x=>`M${x} 2160l107 -107`).join(''),tint(.3),.8);line(g,range(0,3840,28).map(x=>`M${x} 2154h13`).join(''),tint(.6),1.2)},

  // 2600 x 112 from -24: a title block, on whose upper edge a scale lies and what it measures stands.
  panel(g){
    const end=(g,right)=>{
      const ink=tint(.75,SURFACE),thin=tint(.42,SURFACE),word=(x,y,s,size)=>letters(x,y,s,size,right);
      // The scale counts from both ends. Only its first mark has a number: the smallest window, 720 wide, has its middle at 348,
      // and in some window the middle would cut any number further in.
      const from=176,ticks=(first,step,h)=>range(first,1300,step).map(x=>`M${x} 0v${-h}`).join('');
      fill(g,`M${from} 1V-14H1300V1Z`,SURFACE);line(g,`M${from} 0V-14H1300`,ink,1);
      line(g,ticks(from+10,10,3.5),thin,.9);line(g,ticks(from+50,50,6),ink,1);line(g,ticks(from+100,100,13.5),ink,1);
      line(g,word(from+114,-5,'10',6.5),YELLOW,.9,{'stroke-linecap':'round'});
      if(right){
        // The gramophone, and how high it is
        gramophone(g,74,0,.19,WHITE,GROUND,.9);
        line(g,'M70 -22.3H122M118 -22V0',ink,.8);fill(g,'M118 -22.3l-1.8 6h3.6zM118 0l-1.8 -6h3.6z',ink);
        line(g,word(129,-7.5,'22',7),YELLOW,.9,{'stroke-linecap':'round'})}
      else{
        // Three wheels in mesh, cut off by the edge, with their axes
        [[52,2,22,20],[93.5,-1,17,16],[125,2,13,12]].forEach(([x,y,r,z],i)=>{P(g,gear(x,y,r,z,1.5,i%2*.5),{fill:GROUND,stroke:WHITE,'stroke-width':1,'stroke-linejoin':'round'});line(g,ring(x,y,r*.62)+ring(x,y,r*.2),ink,.8)});
        line(g,'M24 2H152M52 -24V2M93.5 -23V2M125 -18V2',YELLOW,.6,{'stroke-dasharray':'7 2 2 2'})}
      // The player's own paper again, up to its edge
      fill(g,'M0 1H1300V79.5H0Z',SURFACE);
      line(g,range(10,1300,10).map(x=>`M${x} 2V79`).join('')+range(10,79,10).map(y=>`M0 ${y}H1300`).join(''),tint(.055,SURFACE),.5);
      line(g,'M0 1H1300',WHITE,1.8);
      // The row of small print at the foot, below the cover and the times
      fill(g,'M0 79.5H1300V88H0Z',DEEP);line(g,'M0 79.5H1300',thin,.9);
      line(g,(right?[24,68,120,144]:[24,68,102,146,170]).map(x=>`M${x} 79.5v9`).join(''),thin,.9);
      line(g,(right?[['DRAWN',46],['CHECKED',94],['C',132]]:[['SCALE',46],['1:4',85],['SHEET',124],['78',158]]).map(([w,x])=>word(x,86.3,w,5)).join(''),tint(.7,SURFACE),.7,{'stroke-linecap':'round'});
      line(g,'M3 62V84.5H16M3 26V6H20',YELLOW,1.6)};
    end(g,false);end(flip(g,2600),true)},

  bar(g,w){ // a dimension line whose arrow stands at the place in the song
    line(g,`M0 0H${w}M0 -9V7M${w} -9V7`+range(1,20,1).map(i=>`M${n(w*i/20)} 0V${i%5?-4:-7}`).join(''),'#82a4c3');
    fill(g,`M${w} 0l-9 -2.5v5z`,PALE);
    const done=line(g,'M0 0',YELLOW,3),tip=fill(g,'M0 0l-10 -4.5v9zM-.6 -9H.6V7H-.6Z',YELLOW);
    return t=>{const x=+(w*t).toFixed(2);done.setAttribute('d',`M0 0H${Math.max(0,x-6)}`);tip.setAttribute('transform',`translate(${x} 0) scale(${Math.min(1,x/10)} 1)`)}},

  fader(g,h){ // a scale along which a cursor slides
    const m=h/2;let d='';for(let i=0;i<=8;i++){const y=h*i/8,l=i%4?4:8;d+=`M${-l} ${y}H${l}`}
    el('path',{d:d+`M0 0V${h}`,stroke:'#82a4c3',fill:'none'},g);
    const done=el('path',{stroke:YELLOW,'stroke-width':3},g),k=el('g',{},g);
    el('path',{d:'M-13 -7H13V7H-13Z',fill:GROUND,stroke:YELLOW,'stroke-width':1.6},k);el('path',{d:'M-13 0H-4M4 0H13M-1.5 0H1.5M-19 -3L-14.5 0L-19 3ZM19 -3L14.5 0L19 3Z',fill:YELLOW,stroke:YELLOW,'stroke-width':1.2},k);
    return t=>{const y=+(h*(1-t)).toFixed(2);done.setAttribute('d',`M0 ${m}V${y}`);k.setAttribute('transform',`translate(0 ${y})`)}},

  // 1200 x 600 from the window's lower edge: a sheet with its border. All but the outer 12 lies under words, and
  // the window may be as high as its screen, so everything at the sides goes on up to `top`.
  float(g){
    const top=-3400,tall=600-top;
    el('rect',{x:-20,y:top,width:1240,height:tall,fill:GROUND},g);
    line(g,range(top,560,10).filter(y=>y%50).map(y=>`M0 ${y}H1200`).join(''),tint(.035),.5);
    line(g,range(top,560,50).map(y=>`M0 ${y}H1200`).join(''),tint(.085),.7);
    const end=(g,right)=>{
      line(g,range(20,600,10).filter(x=>x%50).map(x=>`M${x} ${top}V560`).join(''),tint(.035),.5);line(g,range(50,600,50).map(x=>`M${x} ${top}V560`).join(''),tint(.085),.7);
      // What is drawn on the sheet, as a shade without a line, for lyrics lie on it; the higher the window, the more of it.
      const shade=tint(.12),wheel=(x,y,r,z)=>P(g,gear(x,y,r,z,r*.07,0)+ring(x,y,r*.7)+ring(x,y,r*.46)+ring(x,y,r*.16),{fill:shade,'fill-rule':'evenodd'});
      const horn=y=>{const h=el('g',{transform:`translate(98 ${y}) scale(1.32)`},g);P(h,CASE,{fill:shade});P(h,HORN,{fill:shade});line(h,'M20 -52C32 -54 34 -46 33 -38M-32 -42H6M26 -42L2 -47',shade,4)};
      for(let y=right?557:490,i=right?1:0;y>top;y-=240,i++)i%2?horn(y):(wheel(72,y,54,28),wheel(125,y-62,26,14));
      // The small print of the title block; the lines over it are pale, for in a window of one line the words lie on them.
      fill(g,'M0 561H600V600H0Z',SURFACE);line(g,'M0 556.5H600M0 561H600'+range(60,600,50).map(x=>`M${x} 556.5v4.5`).join(''),tint(.15),1);
      // The border, with a letter to each zone and a scale at the foot
      fill(g,`M-2 ${top}H11V589H600V602H-2Z`,DEEP);
      line(g,`M1.5 ${top}V598.5H600`,tint(.45),.8);line(g,`M10.7 ${top}V589.3H600`,WHITE,1.6);
      const zones=range(0,34,1).map(i=>[540-116*i,'ABCDEFGHJKL'[i%11]]);
      line(g,zones.map(([y])=>`M1.5 ${y-58}h9`).join('')+range(110,600,98).map(x=>`M${x} 589.5v9`).join(''),PALE,.9);
      line(g,zones.map(([y,c])=>letters(6,y+3,c,6.5,right)).join('')+[1,3,4,5].map(i=>letters(98*i-37,597,i,5.5,right)).join(''),PALE,.8,{'stroke-linecap':'round'});
      line(g,'M1.5 574V598.5H26',YELLOW,2.4);
      fill(g,range(0,4,1).map(i=>box(122+20*i,591.3+(i%2)*2.8,20,2.8)).join(''),WHITE);line(g,box(122,591.3,80,5.6),WHITE,.7)};
    end(g,false);end(flip(g,1200),true)}
});
})();
