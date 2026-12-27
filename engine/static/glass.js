// GLAZE. The native team strip and the native charge dial are in the footage.
// No background tiles, rim strokes or replacement icons are drawn over them.
function tint20(c,to,k){return '#'+[1,3,5].map(n=>Math.round(lerp(parseInt(c.slice(n,n+2),16),parseInt(to.slice(n,n+2),16),k)).toString(16).padStart(2,'0')).join('')}
function airy(x,y,w,h,c,a){
 C.save();C.translate(x,y);C.scale(w,h);
 let g=C.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,colored(c,a));g.addColorStop(.43,colored(c,a*.59));g.addColorStop(1,colored(c,0));C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore()
}
function glassTimer(){
 let str=clockText(tm,S),end=P.mainEnd&&tm<P.mainEnd?P.mainEnd:P.length;
 let phase=1-((end-tm)%1),k=P.tickMotion?Math.exp(-phase*9):0;
 // Only change the clock face, retaining the actual game's timer silhouette.
 if(P.timer==='game')return;
 C.fillStyle='#09090b';C.fillRect(-38,-18,76,36);
 let grad0=C.createLinearGradient(-21,-19,12,18),phase0=.5+.39*Math.sin(tm*2.6);
 grad0.addColorStop(0,tint20(S.color[0],'#fcfdff',.77));grad0.addColorStop(phase0,'#ffffff');grad0.addColorStop(1,tint20(S.color[1],'#fff8e9',.7));
 at(0,0,()=>{glow('#def7ff',2*k);text(str,0,0,32,grad0,73,.5,true)},0,1+.032*k)
}
function outerLight(i){
 let c=S.color[i],side=i?1:-1;
 for(let j=0;j<4;j++){
 let id=4*i+j,x=S.centers[id]-(i?820:460),pl=S.players[id],d=tm-(pl.at??-8),dead=pl.status==='dead';
 let count=S.players.slice(i*4,i*4+4).filter(v=>v.status!=='dead').length;
 let glowOn=pl.status==='ready'||(count===1&&!dead&&P.last);
 if(media['p'+id]||media['cell-'+(S.clipKey||S.k)+'-'+id]){
  at(x,0,()=>{path(pl.octo?octo:body,c);orbitArt(id,pl,c)});continue
 }
 if(!P.veilOuter)continue;
 let q=prevOf(P.events.filter(v=>v.kind==='action'&&v.count>=4&&v.t>=S.t),tm),delta=q&&i?tm-q.t-j*.047:8;
 if((d>.64&&!glowOn)&&(delta<0||delta>.78))continue;
 C.save();C.globalCompositeOperation='lighter';let alpha=clamp(P.fx*.8);
 if(glowOn){
 let theta=2.9*tm+id;
 airy(x-8,-19,32,18,tint20(c,'#f3fbff',.45),alpha*(.2+.07*Math.sin(theta)));
 airy(x+Math.cos(theta)*18,Math.sin(theta)*20,11,10,'#fafbff',alpha*.35)
 }
 if(d>=0&&d<.64){
 let strength=alpha*(1-smooth(d/.64));
 airy(x,-6,37,32,dead?'#f3edfb':c,.29*strength);
 for(let a=0;a<6;a++){let t=1.047*a+j*.9,r=17+28*d;airy(x+r*Math.cos(t),r*.78*Math.sin(t)-d*10,3.2,3.6,c,strength*.9)}
 }
 if(delta>=0&&delta<.78){
 let f=clamp(delta/.78);airy(x,-3,42,39,'#ffca6a',.42*alpha*Math.sin(f*Math.PI));
 airy(x+10,14-f*37,12,7,'#fff8c2',alpha*(1-f))
 }
 C.restore()
 }
}
function quietDial(){
 if(S.customDial){ring20();return}
 if(media.dial||media['cell-'+(S.clipKey||S.k)+'-dial']){
  dot(0,0,34,'#181724');if(!overlay('cell-'+(S.clipKey||S.k)+'-dial',0,0,56,51))overlay('dial',0,0,56,51)
 }
 if(!P.veilOuter)return;
 let q=prevOf(P.events.filter(v=>v.t>=S.t&&(v.kind==='cast'||v.kind==='full')),tm);
 let age=tm-(q?.t??-8),spark=Math.exp(-age*7),full=S.charge>=100&&!S.spending,angle=full?tm*4:-Math.PI/2+Math.PI*1.5*S.charge/100;
 C.save();C.globalCompositeOperation='lighter';C.globalAlpha*=clamp(P.fx);
 if(S.charge>0){let r=59;airy(r*Math.cos(angle),r*Math.sin(angle),11,11,'#fff4bc',.38+spark*.38)}
 if(full||age<.56){
 for(let j=0;j<12;j++){
 let t=angle-j*.135,rr=62+5*spark;
 airy(rr*Math.cos(t),rr*Math.sin(t),15,14,full?'#fff3bc':S.color[0],(1-j/12)*(.1+.21*spark))
 }}
 C.restore()
}
function mistSide(i,b){
 let mode=S.mode,sgn=i?1:-1,col=S.color[i],c=tint20(col,'#f8f7ff',.34),frost=tint20(col,'#ffffff',.78),ink=tint20(col,'#121825',.72);
 const n=S.score[i],pen=S.pen[i],u=tm,v=b[33],air=b[34],k=b[32],pct=clamp(1-n/100);
 const wide=mode==='tower',rip=mode==='clam',pool=mode==='zone',span=(wide?257:pool?190:rip?192:238)*(P.silkWidth||1);
 const gt=x=>Math.sin(Math.PI*clamp(x));
 const env=x=>smooth(x/.16)*(1-smooth((x-.62)/.38));
 let scoreX=(span+11)*sgn;
 // Distributed optical mass, feathered in both axes, so action never enters a rectangular container.
 C.save();C.scale(sgn,1);C.translate(19,0);
 let w=span;
 if(!S.muteMeter){
 let a=P.silkAlpha??.91;
 if(P.breathe){
  let bell=prevOf(P.events.filter(e=>e.kind==='action'&&e.count&&e.t>=S.t),tm);
  let d=tm-(bell?.t??-5);a*=.58+.31*clamp(k+.65*v)+.11*Math.exp(-d*6);
  if(S.k===100&&S.t0>1.35||S.k===107&&S.t0<.97)a*=.64
 }
 C.globalAlpha*=a;
 airy(w*.44,1,w*.62,27,ink,.42);
 function sample(x,lag){let j=clamp(x)*28+1,idx=Math.floor(j);let a=inkHistory[lag]||b;return lerp(a[idx],a[idx+1],j-idx)}
 function field(x,j){
 let p=j*.18,r=sample(x,j%3),amp=env(x);
 if(wide){
  let h=9*Math.sin(10.4*x-u*3.1+p)+3.8*Math.sin(19*x+u*3.6-p);
  return amp*(h*(.40+.44*r+.3*v)+Math.sin(32*x-8*u+p)*air*1.5+(j-4)*(1.1+1.95*r+1.45*k))
 }
 if(pool){
  let h=2+Math.sin(x*10+u*3.1+p)*2.1;
  return amp*(h-(r*r*12+4*k)+(j-3)*(1.7+r*.82)+Math.sin(15*x-u*4+p)*1.35)
 }
 if(rip){
  let l=S.held[i],jitter=Math.sin(13*x-u*3.6+p*1.1);
  return amp*(Math.cos(6*x+u*2-p)*5+jitter*(2+6*v)+(j-4)*(1.15+Math.min(8,l)*.09+1.3*r)+3*air*Math.sin(20*x+p+u*5))
 }
 return amp*(Math.sin(6.4*x-u*2.55+p)*6.2+Math.sin(14*x+u*2-p)*3.8+(j-4)*(1.9+1.1*r+1.1*k)-3*r)
 }
 function shade(t1,lo,hi,mid){
 let g=C.createLinearGradient(0,0,w,0),pos=.22+.49*(.5+.5*Math.sin(tm*1.8+.34*t1+i*.33));
 g.addColorStop(0,colored(lo,0));g.addColorStop(.14,colored(lo,.7));g.addColorStop(pos,mid);g.addColorStop(.76,colored(hi,.61));g.addColorStop(1,colored(hi,0));return g
 }
 // Staggered, translucent sheets with a shared moving highlight.
 for(let j=1;j<=8;j++){
  let q=new Path2D(),edge=new Path2D();
  for(let n=0;n<=84;n++){let x=n/84,y=field(x,j);q.lineTo(x*w,y);edge.lineTo(x*w,y)}
  for(let n=84;n>=0;n--){let x=n/84;q.lineTo(x*w,field(x,j-1))}
  q.closePath();C.save();
  let lip=j===2||j===6||j===8;
  C.globalAlpha*=rip?.68:pool?.76:.73;
  draw(q,shade(j,j>4?col:c,col,lip?frost:c));
  C.globalAlpha*=lip?.87:.54;
  draw(edge,null,shade(j,col,frost,WHITE),lip?1.25:.62);
  C.restore()
 }
 let glowAt=.12+.69*(.5+.5*Math.cos(u*2.6+i));
 airy(w*glowAt,field(glowAt,4),w*.22,10+5*v,frost,.24+.24*air);
 if(pool){
  // The two ink surfaces read as one when placed over a bright patch.
  for(let m=0;m<2;m++){
   let lineShape=new Path2D();
   for(let j=0;j<=42;j++){
    let x=(m+j/42)*.5,t=gt(j/42);
    lineShape.lineTo(x*w,env(x)*(9-t*(6+9*sample(x,0)+k*5)))}
   draw(lineShape,null,shade(m,frost,col,WHITE),1.4)
  }
 }
 if(rip){
  // Carry count changes displace a single refracted ripple through the shared membrane.
  let ev=prevOf(P.events.filter(x=>x.kind==='held'&&x.i===i&&x.t>=S.t),tm);
  let pos=1-clamp((tm-(ev?.t??-8))/.58);
  if(pos>0)airy(pos*w,0,28,22,WHITE,gt(pos)*.48)
 }
 let hit=P.strikes?.findLast(t=>t<=tm+P.shift),dt=hit==null?9:(tm+P.shift-hit);
 if(dt<.51){
  let x=(dt/.51)**.7;
  if(rip)x=1-x;
  let y=field(x,4);
  airy(x*w,y,13+7*k,5+6*air,WHITE,.84*env(x));airy(x*w,y,3.7,2.2,WHITE,.88*env(x))
 }
 if(P.showRatio&&pct>0){
  let x=lerp(.12,.86,pct);
  let g=C.createLinearGradient(0,0,w*x,0);g.addColorStop(0,colored(col,0));g.addColorStop(1,frost);
  let h=new Path2D();
  for(let j=0;j<=40;j++){let q=x*j/40;h.lineTo(w*q,env(q)*12)}
  draw(h,null,g,1.4);airy(w*x,env(x)*12,4,3,WHITE,.9)
 }
 }
 C.restore();
 if(P.showCount){
  at(scoreX,0,()=>{
   let e=prevOf(P.events.filter(t=>t.t>=S.t&&t.kind==='score'&&t.i===i),tm),f=Math.exp(-7*(tm-(e?.t??-7)));
   airy(0,0,46,27,ink,.53);
   C.shadowColor='#100b21d9';C.shadowBlur=4.5;C.shadowOffsetY=1;
   let fill=grad(-16,29,'#fff',frost,c);
   at(0,0,()=>{text(n,0,1,26,fill,47,2.3,true)},0,1+f*.06);
   if(pen)text('+'+pen,0,22,13,WHITE,38,2,true)
  })
 }
}
function glassUI(){
 S.color=curr(tm).color;const b=aerate(tm);
 inkHistory=[b,aerate(Math.max(0,tm-.041)),aerate(Math.max(0,tm-.098))];
 layer('L',()=>outerLight(0));layer('R',()=>outerLight(1));layer('clock',glassTimer);
 if(S.mode!=='turf'||P.turfMusic){
 for(let i=0;i<2;i++)layer(i?'right':'left',()=>{C.translate(i?-94:94,-6);mistSide(i,b)});
 layer('icon',()=>{C.translate(0,-7);let e=prevOf(P.events.filter(t=>t.kind==='action'&&t.t>=S.t),tm),age=tm-(e?.t??-5);
 let scale=S.actionScale||1;C.scale(scale,scale);window.orbitKick=P.anchorMotion&&e?.count?P.slideLimit*Math.exp(-age*11)*Math.sin(29*age):0;glyphV2(b);window.orbitKick=0});
 layer('words',()=>{C.translate(0,-16);voicedWords()})
 }
 layer('dial',quietDial);
 layer('sub',()=>{let k='cell-'+(S.clipKey||S.k)+'-sub';if(media[k]||media.sub){dot(0,0,20,'#fbff33');if(!overlay(k,0,0,32,32))overlay('sub',0,0,32,32)}})
}
function glassLabel(n,f){
 let col=S.color[0];C.save();C.translate(28,9);C.rotate(-.1);
 C.shadowColor='#11091c';C.shadowBlur=4;C.shadowOffsetY=1;
 text('×'+n,0,0,18,n===4?'#fff596':WHITE,27,2.7,true);C.restore()
}
async function openGlass(config){await loadSlots();await openSession(config,true,true,true)}
