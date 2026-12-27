// HUD renderer for local footage.
function pulseClock(){
 if(S.clockMode==='native')return;
 if(S.clockMode==='ot'){text('加时',0,0,27,'#ffae46',76,1,true);return}
 P.timer=S.clockMode||'remain';
 if(P.timer==='game'||S.overtime)return;
 const time=tm>=P.mainEnd-1/120-1e-6?'0:00':clockText(tm,S),last=clockText(Math.max(0,tm-.20),S);
 const diff=P.mainEnd-tm,age=(1-diff%1)%1,travel=(P.tickMotion&&tm>.2)?1-smooth(age/.19):0;
 const col=diff<5?'#ffb759':S.color[0],end=diff<5?'#ff7557':S.color[1];
 C.save();C.translate(-1,-.3);C.transform(1,.016,-.036,1,0,0);
 C.beginPath();C.rect(-39,-18,78,36);C.clip();
 const size=29,centers=[-27,-11,4,25];
 let g=C.createLinearGradient(0,-15,0,15);g.addColorStop(0,'#ffffff');g.addColorStop(.56,'#ffffff');g.addColorStop(1,tint20(end,'#ffffff',.54));
 for(let j=0;j<4;j++){
  let x=centers[j],k=time[j]===last[j]||diff<.02?0:travel;

  C.globalAlpha=1-.10*k;
  if(j===1){let a=.5+.5*Math.cos(age*tau);for(let y of [-5,5])dot(x,y,2.65,tint20(col,'#ffffff',.4+.5*a))}
  else{C.shadowColor=col;C.shadowBlur=3+4*k;text(time[j],x,4*k,size-4*k,g,19,0,true);C.shadowBlur=0}
 }
 C.restore();
 // Fraction of the demonstration remaining, contained within the original plate.
 let l=C.createLinearGradient(-32,0,32,0);l.addColorStop(0,col);l.addColorStop(1,end);
 let remain=clamp(diff/P.mainEnd);C.fillStyle=l;C.fillRect(-32,17,64*remain,1.5);
 airy(-32+64*remain,17,6,2,'#ffffff',.96)
}
function pulseSide(i,b){
 let sign=i?1:-1,c=S.color[i],pale=tint20(c,'#ffffff',.68),deep=tint20(c,'#060822',.70),
 mode=S.mode,clam=mode==='clam',fish=mode==='fish',zone=mode==='zone',
 width=clam?129:zone?144:fish?205:214,
 k=b[32],mid=b[33],hi=b[34],t=tm,phase=t*3.5;
 let atBeat=prevOf(P.events.filter(v=>v.kind==='score'&&v.i===i&&v.t>=S.t),tm);
 let bump=Math.exp(-7*(tm-(atBeat?.t??-10)));
 let last=P.strikes.findLast(v=>v<=tm),dt=tm-(last??-9);
 const val=(x,j=0)=>{let v=clamp(x)*28+1,n=v|0,a=inkHistory[j];return lerp(a[n],a[n+1],v-n)};
 C.save();C.scale(sign,1);C.translate(36,0);
 airy(width*.5,1,width*.75,28,deep,.57);
 const fade=(col,hi)=>{let g=C.createLinearGradient(0,0,width,0);g.addColorStop(0,colored(col,0));g.addColorStop(.13,col);g.addColorStop(.58,hi);g.addColorStop(.88,col);g.addColorStop(1,colored(col,0));return g};
 if(fish){
  // Counter-rotating ribbons coil round the moving current.
  for(let s=0;s<3;s++){
   const line=new Path2D(),ridge=new Path2D(),ang=s*tau/3;
   let f=(x,edge)=>{let h=Math.sin(x*Math.PI)**.65;
    let a=ang+8*x-phase+val(x,1)*.44;
    return h*(Math.sin(a)*(7+8*mid+5*val(x,s))+Math.cos(16*x-phase)*hi*3+edge*(2+6*k+val(x)*5)*(.8+.38*Math.cos(a)))};
   for(let j=0;j<=70;j++){let x=j/70;line.lineTo(x*width,f(x,-.5));ridge.lineTo(x*width,f(x,-.5))}
   for(let j=70;j>=0;j--)line.lineTo(j/70*width,f(j/70,.5));
   C.globalAlpha=.73;draw(line,fade(c,s===1?pale:c));C.globalAlpha=.96;draw(ridge,null,fade(c,'#ffffff'),1.35)
  }
  for(let j=0;j<14;j++){let x=(j*.373+t*(.21+j*.008))%1;let y=Math.sin(j*7+phase+x*5)*18;dot(x*width,y,Math.sin(x*Math.PI)*(.6+1.45*hi),pale)}
  if(dt<.55){let x=dt/.55;airy(x*width,Math.sin(8*x-phase)*9,19,9,'#ffffff',Math.sin(x*Math.PI)*.83)}
 }else if(clam){
  // Pearls visualize spectral bands. The numbers at the ends remain the native carry indicators.
  let ev=prevOf(P.events.filter(q=>q.kind==='held'&&q.i===i&&q.t>=S.t),tm);
  for(let j=0;j<7;j++){
   let x=(j+.5)/7,a=val(x,j%3),w=Math.sin(x*Math.PI),y=Math.cos(x*6+phase)*(.6+3.6*mid);
   let age=tm-(ev?.t??-2)-(6-j)*.067;
   let push=age<0?0:Math.exp(-age*9);
   let r=2.3+w*2.6+3.6*a+1.1*k+push*1.3;
   for(let u=0;u<3;u++){
    let tt=(u/3+t*.74+j*.26)%1;
    let ry=(j%2?-1:1)*(r+12*tt);
    dot(width*x+Math.sin(tt*6+j)*3,y+ry,Math.sin(Math.PI*tt)*(.6+1.3*hi),pale)
   }
   at(width*x,y-3*push,()=>{
    let g=C.createRadialGradient(-r*.28,-r*.37,0,0,0,r);
    g.addColorStop(0,'#ffffff');g.addColorStop(.25,pale);g.addColorStop(.64,c);g.addColorStop(.91,deep);g.addColorStop(1,pale);
    airy(0,0,1.8*r,1.8*r,c,.5);
    dot(0,0,r,g);dot(-r*.3,-r*.37,r*.18,'#ffffff');
    if(push>.08)dot(0,0,r+9*(1-push),null,colored('#ffffff',push),1.6);
    if(a>.58)arc(0,0,r+2,-2.7,-2.7+1.8*a,pale,1.1)
   })
  }
 }else if(zone){
  // Two separated banks of ink with a mirrored spectrum, softened at both tips.
  for(let j=0;j<26;j++){
   let x=(j+.5)/26,v=val(x),f=Math.sin(x*Math.PI)**.64,H=(2+v*v*21+7*k+2*hi)*f;
   C.globalAlpha=f*.92;
   let g=C.createLinearGradient(0,-H,0,H*.62);
   g.addColorStop(0,pale);g.addColorStop(.38,c);g.addColorStop(.60,'#ffffff');g.addColorStop(.7,c);g.addColorStop(1,colored(c,0));
   let xx=width*x;
   C.beginPath();C.roundRect(xx-2,-H,4,H*1.62,1.95);C.fillStyle=g;C.fill();
   C.fillStyle='#ffffff';C.fillRect(xx-1.5,-H-2,3,1.25)
  }
  C.globalAlpha=1;airy(width*.5,0,width*.52,5,c,.38+.4*mid)
 }else{
  // The rail stays legible between groups of stepped tower sections.
  C.save();C.transform(1,0,-.23,1,0,0);
  let g=fade(c,pale);
  C.fillStyle=g;C.fillRect(0,6,width,2.2);
  for(let j=0;j<16;j++){
   let x=(j+.5)/16,xx=width*x,amp=val(x,j%3),f=Math.sin(x*Math.PI)**.42,
   h=3+Math.floor(f*(1+amp*4+k*1.4))*3.7;
   C.globalAlpha=f;
   C.fillStyle=deep;C.fillRect(xx-5,6-h,10,h);
   for(let u=0;u<h-1;u+=3.7){
    C.fillStyle=u+4>=h?'#ffffff':u+8>=h?pale:c;C.fillRect(xx-4.7,4-u,9.4,2.8)
   }
   if(j%4===1)at(xx,8,()=>{C.fillStyle=pale;C.fillRect(-3,-3,6,6)},Math.PI/4)
  }
  C.restore();if(dt<.5){let x=dt/.5;airy(width*x,6,22,8,'#ffffff',.9*Math.sin(x*Math.PI))}
 }
 C.restore();
 if(S.scoreVisible===false)return;let n=S.score[i],pen=S.pen[i];
 at(sign*(width+60),0,()=>{
  airy(0,1,39,26,deep,.78);
  C.shadowColor='#0c071a';C.shadowBlur=4;
  text(n,0,0,26+2*bump,grad(-15,30,'#ffffff','#ffffff',pale),45,2.7,true);
  if(pen)text('+'+pen,0,20,13,pale,38,1.6,true)
  if(P.showRatio&&n<100){C.fillStyle=c;C.fillRect(-18,13,36*(1-n/100),1.9)}
 })
}
// Local motion stays inside each team silhouette. Last standing is a low flame, never a ready flash.
function pulseTeams(i){
 if(!P.veilOuter)return;
 const tint=S.color[i],white='#ffffff',hi=tint20(tint,white,.71),c=tint20(tint,'#ffda4f',.24);
 const recent=prevOf(P.events.filter(e=>e.kind==='action'&&e.count===4&&e.t>=S.t),tm);
 let alive=S.players.slice(4*i,4*i+4).filter(q=>q.status!=='dead').length;
 for(let n=0;n<4;n++){
  let id=i*4+n,pl=S.players[id],x=S.centers[id]-(i?820:460),d=tm-(pl.at??S.t);
  at(x,1,()=>{
   let ready=pl.status==='ready',lost=pl.status==='dead';
   if(!lost&&alive===1&&P.last&&!ready){
    airy(0,22,32,13,tint,.57+.12*Math.sin(7*tm))
   }
   if(!lost&&media['p'+id])overlay('p'+id,0,0,48,38);
   if(ready&&P.ready){
    let onset=Math.exp(-Math.max(0,d)*6),t=tm*5+id,a=.76+.18*Math.sin(t);
    C.save();C.globalCompositeOperation='lighter';C.globalAlpha=clamp(P.ready);
    airy(0,-3,42,42,hi,.25*a+onset*.18);
    for(let j=0;j<10;j++){
     let ph=(d*1.66+.617*j)%1,side=(j%2?1:-1);
     let px=(23+3*Math.sin(j*5+ph*4))*side,py=25-ph*54,sz=Math.sin(ph*Math.PI);
     airy(px,py,6,10,'#ffeb71',.56*sz);
     inkStar(px,py,(j%3===0?5:2.45)*sz,white)
    }
    for(let j=0;j<2;j++){
     let px=(j?-1:1)*16,py=-19+4*Math.sin(t+j*2);
     airy(px,py,12,12,'#ffda43',.72);glow('#ffcb3c',7);
     inkStar(px,py,(1+.27*Math.sin(t+2*j))*(j?4:6.1)+onset*4.8,white)
    }
    let y=22-48*((d*1.5)%1);
    airy(0,y,27,4,white,.39*Math.sin(Math.PI*((d*1.5)%1)))
    C.restore();
   }
   const hammer=(age,echo)=>{
    let grow=smooth((age+.01)/.14),strike=1-smooth((age-.12)/.27),D=echo?.54:1.01;
    const paper=i?'#ff5045':'#29f6dd',bright=i?'#ffed9d':'#d7fbff';
    C.save();C.translate(0,3+strike*7);C.globalAlpha*=1-smooth((age-D*.61)/(.39*D));
    C.rotate(.28*(1-grow)-.06);
    let r=30+strike*(echo?18:34);C.scale((i&&(S.isQuad&&tm<S.t+2.51)?.57:echo?.76:.88)*r/31,r/31*(.74+.26*grow));
    for(let b=0;b<2;b++){
     const q=smooth((age+.047-b*.049)/.10);
     if(q<=0)continue;
     C.save();C.rotate(b*Math.PI*.5);C.translate(-27,-27);C.scale(q,q);C.translate(27,27);
     let g=C.createLinearGradient(-24,-28,23,25);g.addColorStop(0,bright);g.addColorStop(.43,age<.155?'#fff':paper);g.addColorStop(1,paper);
     path('M-34 -25L-29 -34L-24 -32L-26 -37L-14 -28L32 17L35 23L31 22L35 28L25 35L17 32L14 27Z',g);C.restore()
    }
    for(let n=0;n<8;n++){
     let a=n*2.4+id,w=smooth(age/.33),rr=15+w*(20+7*(n%3));
     C.save();C.translate(rr*Math.cos(a),rr*Math.sin(a)+9*w*w);C.rotate(a+1.57);C.scale(1-w,1-w);path('M-3 0Q-2 -7 0 -13Q7 4 0 4Z',n%2?paper:bright);C.restore()
    }
    C.restore()
   }
   if(lost&&pl.at!=null&&d>=0&&d<1.01)hammer(d,false)
   if(i&&lost)for(let t of (S.sweeps||[])){const q=tm-t-n*(S.k===113?.081:.122);if(q>=0&&q<.46)hammer(q,true)}
  })
 }
}
function pulseDial(){
 C.save();
 if(S.charge>=99.9){
   // Native completion and R prompt overlap the two sides of the ring.
   C.beginPath();C.rect(-98,-88,196,176);
   C.rect(-96,14,64,50);C.rect(31,1,59,70);
   C.clip('evenodd')
 }
 pulseDialLight();C.restore()
}
function pulseDialLight(){
 quietDial();
 if(!P.veilOuter||S.customDial)return;
 let event=prevOf(P.events.filter(x=>x.t>=S.t&&(x.kind==='cast'||x.kind==='full')),tm);
 let age=tm-(event?.t??-3),amount=S.charge/100,r=61,angle=-Math.PI/2+amount*1.5*Math.PI;
 let full=amount>=.999,hot=full?'#fff4aa':'#ffc14d';
 if(amount>.014){
  C.save();glow(hot,6);
  arc(0,0,r,-Math.PI/2,angle,colored(hot,.82),2.5);
  let a=full?tm*4:angle;
  airy(r*Math.cos(a),r*Math.sin(a),15,15,hot,.98);
  if(amount>.08)inkStar(r*Math.cos(a),r*Math.sin(a),5.6,'#ffffff');
  C.restore()
 }
 if(age<.56){
  let j=age/.56;
  C.save();C.globalAlpha=1-smooth(j);
  let col=event.kind==='cast'?S.color[0]:'#fff8b0';
  for(let h=0;h<15;h++){let a=h*2.4,d=60+24*j;airy(Math.cos(a)*d,Math.sin(a)*d,5,5,col,.9)}
  for(let h=0;h<3;h++)arc(0,0,61+14*j,h*tau/3+j*2,h*tau/3+j*2+1.1,col,2.6);
  C.restore()
 }
}
function pulseUI(){if(window.onlyTime){layer('clock',pulseClock);return;}
 let b=aerate(tm);
 inkHistory=[b,aerate(Math.max(0,tm-.042)),aerate(Math.max(0,tm-.1))];
 if(tm>P.length+.001)return; C.save();
 layer('L',()=>pulseTeams(0));layer('R',()=>pulseTeams(1));layer('clock',pulseClock);
 if(S.mode!=='turf'){
  for(let i=0;i<2;i++)layer(i?'right':'left',()=>{C.translate(i?-94:94,-5);pulseSide(i,b)});
  layer('icon',()=>{C.translate(0,-3);const hit=prevOf(P.events.filter(x=>x.kind==='action'&&x.count>0&&x.t>=S.t),tm);const r=1.16+(hit?Math.exp(-7*(tm-hit.t))*.23:0);C.scale(r,r);handWeapon(b,hit)});
 }

 layer('dial',()=>{if(S.dialStyle==='redraw'){dial();at(-47,-42,sub,0,.94)}else{pulseDial();if(S.dialStyle!=='native')discNeedle()}});C.restore()

}
const baseGlass22=glassUI;
glassUI=function(){if(P.pulse)pulseUI();else baseGlass22()};

function tideGlyph(b){
 let e=prevOf(P.events.filter(e=>e.kind==='action'&&e.t>=S.t),tm);
 let id=['special','launch','raiseRPG'].includes(e?.v)?S.special:S.mainId;
 let key='weapon-'+id+'-'+e?.v;
 if(media[key]&&overlay(key,0,0,52,36)){if(e?.count>1)streakCount(e.count,tm-e.t);return}
 glyphV2(b);
}


function handWords(){
 const l=S.lyr;if(!l||tm<l.t||tm>=l.t+l.len)return;
 const a=tm-l.t,hit=l.responses.filter(t=>t<=tm).at(-1),dt=tm-(hit??-12),strong=dt<.41?Math.exp(-6*dt):0;
 const chorus=false;
 const big=chorus,after=false;
 let last=l.units.findLastIndex(x=>x[0]<=a),target=l.units.findLastIndex(x=>x[0]<=(hit??-3)-l.t);
 C.save();C.globalAlpha*=1-smooth((a-l.len+.063)/.063);
 C.font=(big?'italic ':'')+'1000 '+(big?29:24)+'px "Arial Black","Microsoft YaHei UI",sans-serif';
 C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';
 let str=l.units.map(q=>q[1].toUpperCase()),W=str.map(w=>C.measureText(w).width+9),span=W.reduce((a,b)=>a+b,0);
 let x=-span/2;C.scale(Math.min(1,480/span),1);
 for(let j=0;j<=last;j++){
   const r=a-l.units[j][0],p=1-smooth(r/.104),accent=target===j?strong:0;
   C.save();C.translate(x+W[j]/2+(after?-10:5)*p,1+(j%2?5:-7)*p-4*accent);
   C.transform(1+.16*accent,.035*accent,after?-.10*p:.16*p,1+.46*accent+.13*p,0,0);
   C.shadowColor='#100922';C.shadowBlur=4;C.shadowOffsetY=2;
   C.strokeStyle='#160e25';C.lineWidth=4.2;C.strokeText(str[j],0,0);C.shadowBlur=0;
   const col=after?'#3effd5':'#ffda49';
   let fill=C.createLinearGradient(0,-14,0,14);
   fill.addColorStop(0,accent>0?'#fffba4':'#fff');fill.addColorStop(.78,accent>0?'#ff573c':j===last?col:target===j?'#98faff':'#eae9ff');
   C.fillStyle=fill;C.fillText(str[j],0,0);
   if(accent>0){C.globalAlpha*=accent;C.fillStyle='#fff';C.fillRect(-W[j]*.43,16,W[j]*.86,2.8)}
   C.restore();x+=W[j]
 }
 C.restore()
}
function handWeapon(b, latestHit) {
  const event=prevOf(P.events.filter(e=>e.kind==='action' && e.t>=S.t),tm);
  if (animateAction(event, latestHit)) return;
  if (!event) {
    if(S.carry>0) streakCount(S.carry,Infinity);
    return;
  }

  const age=tm-event.t;
  const isMain = event.count && !['special','sub'].includes(event.v);
  if (isMain && media['nativeMain-'+S.k]) {
    const impact=Math.exp(-age*8);
    at(-3*impact,1.3*Math.sin(4*tm),()=>customMain(40,30),-.15*impact+.05*Math.sin(tm*5));
    streakCount(event.count,age);
    return;
  }
  if (event.v==='throw'||event.v==='marker'||
      (S.mainId==='Shooter_Expert_00'&&(event.v==='fire'||event.v==='shot'))) {
    const id=event.v==='throw'?S.sub:event.v==='marker'?'LineMarker':'Shooter_Expert_00';
    const img=window.icon26[id];
    if(img) {
      C.save();
      airy(0,0,49,22,'#141020',.56);
      C.shadowColor='#1b142b';
      C.shadowBlur=6;
      const size=id==='LineMarker'||id==='Shooter_Expert_00'?79:44;
      const rotation=id==='LineMarker'?-.36+.11*Math.sin(16*age):id==='Shooter_Expert_00'?.06*Math.sin(23*age):age*5;
      C.translate((id==='LineMarker'?15:-4)*Math.exp(-age*8),-4*Math.sin(age*14)*Math.exp(-age*5));
      C.rotate(rotation);
      C.drawImage(img,-size*.5,-size*.28,size,size*.56);
      C.restore();
      streakCount(event.count,age);
      return;
    }
  }
  tideGlyph(b);
}
async function readHandIcons(){
 window.icon26={};
 for(let [key,x] of Object.entries(P.assets)){
  let img=new Image();img.src='data:image/svg+xml;base64,'+x;await img.decode();window.icon26[key]=img
 }
}
async function preloadDisc(){
 window.covers24=await Promise.all(P.vinyl.covers.map(async s=>Promise.all(s.frames.map(async d=>{
  let img=new Image();img.src='data:image/png;base64,'+d.src;await img.decode();return {img,end:d.end,y:d.y}
 }))));
}
// A cover cue is independent of the scene cut. The same face across several
// scenes keeps its animation clock, including scrubbing and frame-by-frame export.
let discCues = [];

function rebuildCoverCues() {
  const maximum = P.vinyl.covers.length;
  const choices = new Map([[0, 0]]);
  P.vinyl.changes.forEach((time, index) => {
    if (index < maximum) choices.set(time, index);
  });
  for (const scene of P.scenes) {
    if (Number.isInteger(scene.coverIndex) && scene.coverIndex >= 0 && scene.coverIndex < maximum) {
      choices.set(scene.t, scene.coverIndex);
    }
  }
  discCues = [];
  for (const [start, face] of [...choices.entries()].sort((a, b) => a[0] - b[0])) {
    if (discCues.at(-1)?.face === face) continue;
    const vinylAt = seconds => seconds >= 0 && curr(seconds).dialStyle === 'vinyl';
    const transition = start > 0 && vinylAt(start - .0001) && vinylAt(start);
    discCues.push({ start, face, transition });
  }

  // Bound short changes by both neighbors, so a new transition never
  // interrupts the first one before its returning needle has landed.
  for (let i = 1; i < discCues.length; i++) {
    const cue = discCues[i];
    const next = discCues[i + 1]?.start ?? P.length;
    cue.span = Math.min(1, (cue.start - discCues[i - 1].start) / 1.08, (next - cue.start) / 1.08);
  }
}

function coverAt(seconds) {
  if (!discCues.length) rebuildCoverCues();
  let low = 0;
  let high = discCues.length;
  while (low + 1 < high) {
    const middle = (low + high) >> 1;
    if (discCues[middle].start <= seconds + 1e-7) low = middle;
    else high = middle;
  }
  return low;
}

function coverFrame(cue, seconds) {
  const age = Math.max(0, seconds - cue.start);
  const replacement = media['cover' + cue.face] || media.recordCover;
  if (replacement) return { img: mediaFrame(replacement, age), y: 0 };
  const frames = window.covers24[cue.face];
  const time = (age * 1000) % frames.at(-1).end;
  return frames.find(frame => frame.end > time) || frames[0];
}

const labelColors = ['#ff88b7', '#b1f478', '#ffaf64', '#4ac8ef', '#ffba58', '#ffd76e'];
function sleeveColor(cue) {
  return labelColors[cue.face % labelColors.length];
}

function drawSleeve(cue, seconds, angle) {
  const ink = sleeveColor(cue);
  const edge = tint20(ink, '#ffffff', .72);
  const label = C.createLinearGradient(-17, -21, 12, 23);
  label.addColorStop(0, edge);
  label.addColorStop(.58, ink);
  label.addColorStop(1, cue.face ? '#0c908d' : '#d94913');
  dot(0, 0, 23.8, label, edge, 1.25);
  C.save();
  C.beginPath();
  C.arc(0, 0, 23, 0, tau);
  C.clip();
  for (let i = 0; i < 10; i++) {
    const start = angle + i * tau / 10;
    arc(0, 0, 22, start, start + .28, '#ffffff86', 2.6);
  }
  const { img, y } = coverFrame(cue, seconds);
  const size = 46 / Math.max(img.width, img.height);
  const width = img.width * size;
  const height = img.height * size;
  C.shadowColor = '#181323cc';
  C.shadowBlur = 2;
  C.shadowOffsetY = 1;
  C.drawImage(img, -width / 2, 1.4 * y - height / 2, width, height);
  C.restore();
}

// The 25b record is a reversible solid. Work in 720p coordinates so the
// browser preview, PNG stream and transparent export use the same projection.
const discBuffers = new Map();

function canvasForDisc(size, read) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas.getContext('2d', {willReadFrequently:read});
}
function recordBuffers(density) {
  if (!discBuffers.has(density)) {
    const projectionSize = 208 * density;
    const textureSize = 160 * density;
    const vinylTexture = canvasForDisc(textureSize,true);
    const vinylProjection = canvasForDisc(projectionSize,false);
    const vinylPixels = vinylProjection.createImageData(projectionSize,projectionSize);
    discBuffers.set(density, {projectionSize,textureSize,vinylTexture,vinylProjection,vinylPixels});
  }
  return discBuffers.get(density);
}

function drawVinylFace(cue, seconds, angle) {
 const pale = tint20(sleeveColor(cue), '#ffffff', .72);
 // The edge of the disc clears the inner ends of every original gauge tick.
 let body=C.createRadialGradient(-9,-8,3,0,0,35);
 body.addColorStop(0,'#393641');body.addColorStop(.71,'#090a13');body.addColorStop(.93,'#181a27');body.addColorStop(1,'#05040a');
 dot(0,0,35.25,body,'#080815',1.7);
 for(let n=0;n<8;n++)arc(0,0,24+n*1.38,0,tau,colored('#f2e7ff',n%2?.21:.12),.55);
 let facets=C.createConicGradient(angle*.69,0,0);
 for(let n=0;n<2;n++)for(let [x,a] of [[0,0],[.12,.07],[.2,.37],[.25,.09],[.29,.29],[.4,0],[.5,0]])facets.addColorStop(n*.5+x,colored('#bcd6ff',a));
 dot(0,0,34.1,facets);
 for(let n=0;n<3;n++)arc(0,0,32.6,angle+tau*n/3,angle+tau*n/3+.25,colored(pale,.83),1.1);

 drawSleeve(cue, seconds, angle);
}

function renderTurn(index, seconds, phase, angle) {
  const density = Math.min(3, Math.max(1, Math.ceil(C.canvas.width / 1280)));
  const {projectionSize,textureSize,vinylTexture,vinylProjection,vinylPixels} = recordBuffers(density);
  const side = index % 2 ? -1 : 1;
  const lift = Math.sin(Math.PI * phase) ** 2;
  const yaw = side * Math.PI * smooth((phase-.08)/.84);
  const pitch = -.28 * lift * Math.cos(Math.PI*phase);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const focus = 790/1.5, distance = focus - 493/1.5*lift;
  const offsetX = (-72 + side*8*Math.sin(tau*phase))*lift;
  const offsetY = 98/1.5*lift;
  const radius = 35.8, half = 7.6/3;
  const front = cy >= 0;
  const face = discCues[front ? index-1 : index];
  const view = C;
  C = vinylTexture;
  try {
    C.setTransform(1,0,0,1,0,0);
    C.clearRect(0,0,textureSize,textureSize);
    C.setTransform(2*density,0,0,2*density,textureSize/2,textureSize/2);
    drawVinylFace(face,seconds,angle);
  } finally {
    C = view;
  }
  const texture = vinylTexture.getImageData(0,0,textureSize,textureSize).data;
  const output = vinylPixels.data;
  output.fill(0);
  const originX = distance*sy;
  const originY = -distance*cy*sx;
  const originZ = -distance*cy*cx;
  const extent = projectionSize/2;
  const factor = focus/distance;
  const limit = Math.min(extent,Math.ceil((radius+2)*factor*1.09*density));
  const ink = sleeveColor(face).slice(1).match(/../g).map(v=>parseInt(v,16));
  const height = front ? -half : half;
  const thickness = Math.abs(originZ);
  for(let y=-limit;y<limit;y++) {
    for(let x=-limit;x<limit;x++) {
      const dx=cy*(x+.5)/density-sy*focus;
      const projectedZ=sy*(x+.5)/density+cy*focus;
      const dy=cx*(y+.5)/density+sx*projectedZ;
      const dz=-sx*(y+.5)/density+cx*projectedZ;
      const out=4*((y+extent)*projectionSize+x+extent);
      // Intersect the nearer face and map its UVs to live artwork.
      if(thickness>half && Math.abs(dz)>.001) {
        const t=(height-originZ)/dz;
        const u=originX+t*dx, v=originY+t*dy;
        const rr=u*u+v*v;
        if(t>0 && rr<=radius*radius) {
          const tx=Math.floor(textureSize/2+2*density*(front?u:-u));
          const ty=Math.floor(textureSize/2+2*density*v);
          const src=4*(ty*textureSize+tx);
          const r=Math.sqrt(rr);
          const flare=Math.pow(Math.max(0,Math.cos(Math.atan2(v,u)*2+phase*6.2+.58)),15);
          const gloss=lift*(r>24 ? 92*flare*(.7+.3*Math.sin(12.6*r)) : 0);
          for(let c=0;c<3;c++) output[out+c]=texture[src+c]+gloss+(r>34 ? ink[c]*.24*lift : 0);
          output[out+3]=255;
          continue;
        }
      }
      // A separate ray/cylinder hit keeps the rim visible even exactly edge-on.
      const a=dx*dx+dy*dy, b=originX*dx+originY*dy;
      const disc=b*b-a*(originX*originX+originY*originY-radius*radius);
      if(disc<0 || a<.001)continue;
      const t=(-b-Math.sqrt(disc))/a;
      const z=originZ+t*dz;
      if(t<=0||Math.abs(z)>half)continue;
      const light=(.4*(originX+t*dx)-.87*(originY+t*dy))/radius;
      const shine=185*Math.pow(Math.max(0,1-Math.abs(light-.32)),15);
      for(let c=0;c<3;c++) output[out+c]=10+ink[c]*(.14+.43*Math.max(0,light))+shine+(Math.abs(z)>half-.56?64:0);
      output[out+3]=255;
    }
  }
  vinylProjection.putImageData(vinylPixels,0,0);
  C.save();
  C.translate(offsetX,offsetY);
  C.shadowColor='rgba(8,5,19,'+(.65*lift)+')';
  C.shadowOffsetX=10*lift;
  C.shadowOffsetY=15*lift;
  C.shadowBlur=16*lift;
  C.drawImage(vinylProjection.canvas,-extent/density,-extent/density,208,208);
  C.restore();
}
function discNeedle() {
  const cfg = P.vinyl;
  if (!cfg.active) return;
  const t = tm;
  const active = coverAt(t);
  const next = discCues[active + 1];
  const boundary = next?.transition && next.start - t <= .52 * next.span ? active + 1 : active;
  const change = discCues[boundary];
  const elapsed = change.transition ? (t - change.start) / change.span : Infinity;
  const lift = smooth((elapsed + .52) / .32) * (1 - smooth((elapsed + .17) / .44));
  const lowering = Math.min(.9 * cfg.land, (discCues[1]?.start ?? P.length) * .7);
  const touch = smooth(t / Math.max(lowering, .001)) * (1 - lift);
  const pale = tint20(sleeveColor(discCues[active]), '#ffffff', .72);
  const angle = cfg.spin * tau / 60 * t;
 C.save();
  const swapping = Math.abs(elapsed) < .365;
  if (swapping) {
    dot(0,0,35.5,'#11101b','#050509',1.5);
    arc(0,0,26,0,tau,'#343144',1.2);
    dot(0,0,4,pale);
  } else drawVinylFace(discCues[active], t, angle);

 if(!cfg.needle){if(swapping)renderTurn(boundary,t,.5+elapsed/.73,angle);C.restore();return}
 // Sub-weapon pivot and bent aluminum arm. Its cartridge sits on the black grooves.
 const pivotX=-44,pivotY=-43;
 let q=C.createLinearGradient(pivotX-13,pivotY-15,pivotX+13,pivotY+15);
 for(let [x,v]of [[0,'#faf9ca'],[.15,'#fff8a2'],[.35,'#e7e83b'],[.73,'#ffff54'],[1,'#aea526']])q.addColorStop(x,v);
 dot(pivotX,pivotY,20.6,q,'#13131c',1.1);
 dot(pivotX,pivotY,14.6,'#13131c','#fffeaf',.9);
 at(pivotX,pivotY,()=>{
   const delta=.79*(1-touch)+.06*(Math.sin((t%17.14)*.085))+.026*Math.sin(t*10)*lift;
   C.rotate(delta);
   const curve='M0 -9L-1 12 Q-1 20 4 28 L14 46 L19 51';
   C.shadowColor='#090812c4';C.shadowOffsetY=2+2*(1-touch);C.shadowBlur=4;
   path(curve,null,'#0b0a14',7.3);
   C.shadowBlur=0;C.shadowOffsetY=0;
   path(curve,null,'#81818e',5.4);path(curve,null,'#f4f6ff',2.95);
   C.translate(-.92,0);path(curve,null,'#ffffff',.8);C.translate(.92,0);
   at(16,49,()=>{
    box(-4.4,-6,9.6,14,1.7,'#181823','#e6edf3',1);
    box(-3,-1,6.5,7,1.3,sleeveColor(discCues[active]));dot(0,7,1.6,'#fff');
    airy(0,8,7,7,pale,.18+.62*Math.exp(-Math.abs(change.transition ? elapsed-.27 : t-cfg.land)*10))
   },-.65)
 },0);
 dot(pivotX,pivotY,10.6,'#2a2a38','#dde0ea',1.3);
 dot(pivotX,pivotY,7.7,'#090b12','#727285',.8);
 let lens=C.createLinearGradient(-50,-49,-38,-37);
 lens.addColorStop(0,'#f3f2ff');lens.addColorStop(.54,'#626575');lens.addColorStop(1,'#f6f8fa');
 dot(pivotX,pivotY,5,lens);
 arc(pivotX,pivotY,17.5,angle,angle+.66,'#fff',1.7);
 if(swapping)renderTurn(boundary,t,.5+elapsed/.73,angle);
 C.restore()
}
