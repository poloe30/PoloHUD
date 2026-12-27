// SCORE / 20. HUD animation is driven by game events and music on separate clocks.
let slotSheet=null;
async function loadSlots(){
 if(slotSheet?.naturalWidth)return;
 return
}
function orbitAtlas(i,x,y,w,h,cropW,cropH,dy=0){
 if(!slotSheet||S.sourceRow==null)return false;
 C.drawImage(slotSheet,i*128+64-cropW/2,S.sourceRow*128+64-cropH/2+dy,cropW,cropH,x-w/2,y-h/2,w,h);return true
}
const slantPlate='M-28 -14 L-17 -28 L18 -28 Q23 -28 27 -21 L30 -8 L26 17 L15 26 L-18 26 L-28 18 Z';
function orbitArt(i,pl,col){
 if(overlay('cell-'+(S.clipKey||S.k)+'-'+i,0,0,54,38)||overlay('p'+i,0,0,54,38))return;
 if(pl.photo&&slotSheet){
 C.save();C.clip(new Path2D('M-28 -5L-18 -19Q0 -24 17 -19L28 -8 28 7 17 18Q0 22 -18 18L-28 9Z'));
 orbitAtlas(i,0,-1,58,47,120,94,0);
 // Luminous color over the seat edge, never over the gun.
 let g=C.createRadialGradient(0,0,11,0,0,29);
 g.addColorStop(0,colored(col,0));g.addColorStop(.61,colored(col,.03));g.addColorStop(1,colored(col,.45));C.fillStyle=g;C.fillRect(-30,-24,60,48);C.restore()
 }else art(pl.w,0,-2,53,col,-.21)
}
function crew(side,b){
 const sign=side?1:-1,col=S.color[side],people=S.players.slice(side*4,side*4+4),left=people.filter(x=>x.status!=='dead').length;
 let e=prevOf(P.events.filter(x=>x.kind==='action'&&x.t>=S.t&&x.count===4),tm);
 let sweep=side&&e&&S.t0>0?tm-e.t:4;
 let stateEvents=P.events.filter(x=>x.kind==='state'&&x.t>=S.t&&x.t<=tm+1e-7);
 for(let j=0;j<4;j++){
 let i=j+4*side,pl=S.players[i],mine=i===S.me;
 let dead=pl.status==='dead',hot=pl.status==='ready'||pl.status==='active',solo=!dead&&left===1&&P.last;
 let dt=tm-(pl.at??-20),trigger=Math.exp(-6*dt),m=clamp(dt/.21);
 let time=tm*4.5+i*.47,pulse=.5+.5*Math.sin(time);
 let tint=P.glowTint?P.glowColor:col;
 let victory=clamp(1-Math.abs(sweep-.13-j*.052)/.32);
 let x=(j-1.5)*61+sign*3;
 let shade=dead?'#29273a':col,light=hot?'#fff699':solo?'#ffe691':col;
 let edge=dead?'#9a92ad':WHITE;
 at(x,0,()=>{
 let h=new Path2D(slantPlate);
 at(0,2.7,()=>draw(h,'#141124','#100d1a',2.1));
 if(hot||solo||victory>.01||trigger>.04)glow(victory?'#ffe550':light,FX*(5+6*pulse+5*victory));
 draw(h,dead?grad(-27,58,'#504562','#221d30','#191926'):grad(-28,55,hot?'#fff9af':WHITE,shade,col,'#222045'),victory?'#fff59e':light,1.4);
 glow(BLACK,0);C.save();C.clip(h);
 if(!dead){
 C.fillStyle=grad(-22,46,'#ffffff44','#ffffff00','#00001f66');C.fillRect(-32,-28,65,57);
 // Half-tone heel and a beveled lip.
 for(let d=0;d<12;d++)dot(d*4.2-24,22,1.1,'#20132977');
 orbitArt(i,pl,col);
 if(hot||solo||dt<.44){
 let pos=dt<.44?-47+98*dt/.44:(tm*65+13*i)%113-53;
 C.save();C.translate(pos,0);C.transform(1,0,-.38,1,0,0);
 C.fillStyle='#ffffff59';C.fillRect(-5,-32,10,64);C.fillRect(10,-32,2.5,64);C.restore()
 }
 }else{
 for(let a=-40;a<42;a+=6)line(a,-28,a-19,32,'#c1a6e212',1.5);
 if(dt<.13){C.save();C.globalAlpha=clamp(1-dt/.13);orbitArt(i,pl,col);C.restore()}
 }
 C.restore();
 if(dead){
 let v=clamp(.2+.8*smooth(dt/.093)),w=clamp(.2+.8*smooth((dt-.035)/.093));
 for(let [s,r]of [[1,v],[-1,w]]){
 line(-16,-16*s,-16+32*r,(-16+32*r)*s,'#110f1c',11.5);
 line(-16,-16*s,-16+32*r,(-16+32*r)*s,victory>.03?'#fff3a3':dt<.23?WHITE:'#b0adbe',7.4);
 line(-15,-16*s,-15+30*r,(-16+30*r)*s,dt<.35||victory?'#ffffff':'#ece8fb',1.35)
 }
 if(P.fadeout&&dt<.36)for(let l=0;l<6;l++)at(0,0,()=>dot(21+dt*(29+4*l),0,(1-dt/.36)*3,col),l*1.047+.14)
 }else{
 if(mine){path('M-7 -30H7L0 -24Z',WHITE,BLACK,1.2);line(-9,23,9,23,WHITE,2.4)}
 if(pl.badge)text(pl.badge,1,15,11,WHITE,40,2.1);
 if(hot||solo){glow(tint,6*FX);path('M-23 -21L-17 -27H17L24 -20',null,WHITE,2.2);glow(BLACK,0);gleam(18,-22,6+4*pulse,'#fffad1');gleam(-20,16,5-2*pulse,WHITE)}
 if(S.mode==='clam'&&pl.clams>0){
  if(pl.clams>=8)at(0,19,()=>{box(-12,-6,24,12,6,'#df894b',WHITE,1.5);line(-7,0,7,0,WHITE,1.8);for(let j of [-3,0,3])line(j,-2,j,2,WHITE,1.1)},-.22);
  else for(let t=0;t<pl.clams;t++){let dx=(t-(pl.clams-1)*.5)*6;dot(dx,19,4.1,'#ffdb41','#311030',1.2);line(dx-1.2,18,dx+.7,21,'#80431a',1)}
 }
 }
 if(victory>.02)gleam(-15+victory*26,-20,13*victory,'#fff19c');
 if(!dead)line(-17,-25,15,-25,'#fff8',1.1);
 },0,1+trigger*(dead?.04:.085)+.035*victory)
 }
 // Alive lamps remain tied to players, independent from music amplitude.
 for(let j=0;j<4;j++){
 let x=(j-1.5)*61+sign*3,up=people[j].status!=='dead';
 box(x-16,30,32,2.5,1.2,up?col:'#696178',up?'#ffffffc8':'#14111f',.6)
 }
}
const chronoSeg={
 0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abfgcd'};
const segPaths=[
 'M-8 -17H8L5 -13H-5Z','M9 -16V-2L7 0 5 -3V-12Z','M7 1L9 3V16L5 12V4Z',
 'M-8 17L-5 13H5L8 17Z','M-9 16V3L-7 1 -5 4V12Z','M-9 -16L-5 -12V-3L-7 0 -9 -2Z','M-6 -2H6L8 0 6 2H-6L-8 0Z'
].map(x=>new Path2D(x));
function oneDigit(d,x,y,fg){
 at(x,y,()=>{let id=chronoSeg[d]||'';C.transform(1,0,-.068,1,0,0);
 for(let i=0;i<7;i++){let active=id.includes('abcdefg'[i]);draw(segPaths[i],active?fg:'#ffffff0d',active?'#ffffff8a':null,.44)}
 })
}
function chronometer(){
 let s=clockText(tm,S),ttl=P.mainEnd&&tm<P.mainEnd?P.mainEnd:P.length,sec=ttl-tm;
 let u=P.timer==='up'?tm:P.timer==='game'?S.t0:P.timer==='fixed'?0:P.timer==='custom'?tm:tm-ttl;
 let dt=(u%1+1)%1,v=P.tickMotion?smooth(dt/.145):1;
 let prev=clockText(Math.max(0,tm-dt-.04),{...S,t0:Math.max(0,S.t0-dt-.04)});
 let col=sec<5?'#fff38a':'#c4ffff',flash=P.tickMotion?Math.exp(-dt*11):0;
 let bezel='M-56 -21L-48 -29H42L55 -18V20L46 29H-43L-56 17Z';
 glow('#161328',4);path(bezel,grad(-29,58,'#292c4b','#090d20','#0c1224'),'#101324',2);glow(BLACK,0);
 for(let i=0;i<2;i++)at(0,0,()=>{
 C.scale(i?1:-1,1);glow(S.color[i],6*FX);
 path('M10 -28H43L54 -18V-6M54 10V19L46 27H31',null,S.color[i],2.4);glow(BLACK,0);
 line(46,-20,50,-16,WHITE,1.3)
 });
 C.save();C.beginPath();C.rect(-50,-19,100,38);C.clip();if(s.length>4)C.scale(.82,1);
 let travel=(1-v)*34,pen=-(s.length>4?49:37);
 for(let i=0;i<s.length;i++){
 if(s[i]===':'){for(let y of [-6,6])box(pen-2,y-2,4.6,4.6,1.1,flash>.3?WHITE:'#9ce4ff');pen+=16;continue}
 let change=s[i]!==prev[i]&&prev.length===s.length&&tm>.1;
 if(change&&v<1){C.save();C.globalAlpha*=1-v;oneDigit(prev[i],pen,-34*v,'#96dce6');C.restore()}
 glow(col,FX*(2+flash*2));oneDigit(s[i],pen,change?travel:0,sec<5?'#fff785':WHITE);glow(BLACK,0);pen+=s[i+1]===':'?16:21
 }
 if(flash>.02){C.save();C.globalAlpha*=flash*.7;line(-53,19-38*dt/.32,53,19-38*dt/.32,col,1);C.restore()}C.restore();
 for(let j=0;j<18;j++)box(-35+4*j,22,2.8,2.2,.5,j/18<1-dt?col:'#3b4056');
 if(S.overtime){if(P.timer==='game'){box(-15,-37,30,14,5,'#ff7534',BLACK,1);text('加时',0,-30,10,'#10121d',27)}else{box(-21,-37,42,13,5,'#b3faff',BLACK,1);text('片长',0,-30,10,'#10121d',34)}}
}
function ring20(){
 const col=S.color[0],charge=clamp(S.charge/100),ready=charge>=1&&!S.spending;
 const cast=prevOf(P.events.filter(e=>e.t>=S.t&&e.kind==='cast'),tm),ago=tm-(cast?.t??-6);
 const f=prevOf(P.events.filter(e=>e.t>=S.t&&(e.kind==='full'||(e.kind==='energy'&&e.v>=100))),tm);
 let dt=tm-(f?.t??-6),peak=ready?Math.exp(-dt*5):Math.exp(-ago*8),hot=ready?'#ffef8c':P.ringHue;
 const v=tm*3.8;
 glow(ready?'#ffe789':col,FX*(ready?13:6));dot(0,0,62,'#101222',hot,1.3);glow(BLACK,0);
 dot(0,0,59,grad(-62,124,'#41394b','#151425','#0d1020'),'#8c8997',1.2);
 const count=25,begin=-Math.PI/2,step=1.5*Math.PI/count;
 C.lineCap='butt';
 for(let i=0;i<count;i++){
 let a=begin+i*step+.017,end=a+step-.042,q=clamp(charge*count-i);
 arc(0,0,48,a,end,'#48445c',15.8);
 if(q>0){
 let color=ready?'hsl('+((i*8+tm*136)%360)+' 100% 86%)':hot;
 let g=C.createRadialGradient(0,0,39,0,0,57);g.addColorStop(0,color);g.addColorStop(.55,ready?'#fffdee':'#ffe25b');g.addColorStop(1,color);
 glow(color,FX*(ready?5.5:2.7));arc(0,0,48,a,a+q*(end-a),g,15.8);glow(BLACK,0);
 arc(0,0,54,a,a+q*(end-a),'#ffffffc7',1.35)
 }
 }
 C.lineCap='round';dot(0,0,37,grad(-38,75,'#141420','#211f2d'),col,1.45);
 // Original special image, shown without the native charge ticks.
 if(!overlay('cell-'+(S.clipKey||S.k)+'-dial',0,-3,54,47)&&!overlay('dial',0,-3,54,47)){
 at(0,-3,()=>{C.beginPath();C.arc(0,0,31,0,tau);C.clip();
 if(!S.dialPhoto||!orbitAtlas(8,0,0,70,70,120,120))art(S.special,0,0,54,col,-.67)
 },peak*.09,1+peak*.04)
 }
 let theta=begin+1.5*Math.PI*charge;if(charge>0)gleam(55*Math.cos(theta),55*Math.sin(theta),4.8+3*peak,'#fffade');
 if(ready&&P.burst){
 C.save();C.globalAlpha*=clamp(P.halo*.91);glow('#fff387',10*FX);
 arc(0,0,65,v,v+3.8,WHITE,2);arc(0,0,65,v+4.18,v+5.73,hot,2);
 for(let j=0;j<5;j++){let g=v+j*tau/5;gleam(Math.cos(g)*64,Math.sin(g)*64,P.spark*(5+3*Math.sin(g*3)+7*peak),WHITE)}
 if(dt<.57){C.globalAlpha*=1-smooth(dt/.57);arc(0,0,59+22*smooth(dt/.52),0,tau,hot,2.3)}
 C.restore()
 }
 if(ago<.48&&P.burst){C.save();C.globalAlpha*=1-smooth(ago/.48);for(let j=0;j<10;j++)at(0,0,()=>line(61,0,71+11*peak,0,j%2?WHITE:col,2.6),j*.628+ago);C.restore()}
 if(ready&&P.rPrompt){at(-113,39,()=>{text('蓄力完成!',0,0,21,WHITE,110,3.6)},-.03,1+.08*peak);dot(54,45,14,'#22222e',WHITE,1.3);text('R',54,45,16);text('按下',53,26,12,WHITE,33,2.6)}
}
function sub20(){
 let e=prevOf(P.events.filter(e=>e.kind==='full'&&e.t>=S.t),tm),d=tm-(e?.t??-5);
 dot(0,1,23,'#161622');dot(0,0,21.5,'#ffff5e',WHITE,1.2);
 if(!overlay('cell-'+(S.clipKey||S.k)+'-sub',0,0,33,33)&&!overlay('sub',0,0,33,33)){
 C.save();C.beginPath();C.arc(0,0,18.7,0,tau);C.clip();
 if(!S.dialPhoto||!orbitAtlas(9,0,0,40,40,78,78))art(S.sub,0,0,31,BLACK);
 C.restore()
 }
 arc(0,0,23,tm*2,tm*2+1.9,S.color[0],2.2);if(d<.4)gleam(16,-15,9*(1-d/.4),WHITE)
}
// Persistent score occupies a fixed axis. Music affects the fluid and glints, never the score or inventory.
function numberPod(i,x,y){
 let col=S.color[i],val=S.score[i],pen=S.pen[i];
 let e=prevOf(P.events.filter(a=>a.kind==='score'&&a.t>=S.t&&a.i===i),tm),d=tm-(e?.t??-5);
 let bright=Math.exp(-d*8),lead=S.leader===i+1,active=S.mode==='zone'&&S.z1===i+1;
 at(x,y,()=>{
 let plate='M-30 -14Q-28 -20 -21 -20H23L32 -11V13L23 20H-23L-31 12Z';
 if(active||bright>.15)glow(col,6*FX);path(plate,grad(-21,43,active?col:'#383448','#191629','#18152a'),col,2.2);glow(BLACK,0);
 if(lead)path('M-17 -20L-12 -24 0 -21 12 -24 17 -20Z','#fff193');
 text('剩余',0,-12,10,active?'#ffffff':col,36,1.5);
 at(0,5,()=>text(val,0,0,23,bright>.45?'#fff699':WHITE,50,1.1,true),0,1+.10*bright);
 if(pen){box(-19,21,38,16,7,'#28233d',col,1.2);text('+'+pen,0,29,12,WHITE,33,0,true)}
 if(bright>.09)gleam((1-2*i)*20,-13,10*bright,WHITE)
 },i?.035:-.035)
}
function chargeRule(i,w,y){
 let col=S.color[i],progress=clamp((100-S.score[i])/100);
 let x=2,w0=w-4;
 line(x,y,w0,y,'#241734ae',4.4);
 if(progress){glow(col,3*FX);line(x,y,x+(w0-x)*progress,y,col,3.6);glow(BLACK,0);dot(x+(w0-x)*progress,y,2.8,WHITE,col,1.25)}
 for(let j=1;j<10;j++)line(x+j*(w0-x)/10,y-1.4,x+j*(w0-x)/10,y+1.4,'#ffffff9c',.9)
}
function fish20(i,b,w){
 let hot=S.color[i],kick=b[32],edge=b[34],fraction=(100-S.score[i])/100;
 let plate='M-1 0L12 -14H'+(w-13)+'L'+w+' 0L'+(w-13)+' 14H12Z';
 path(plate,grad(-15,30,colored(hot,.75),'#262242ca',colored(hot,.6)),hot,1.5);
 let steps=14,unit=(w-21)/steps;
 for(let j=0;j<steps;j++){
 let a=b[i?30-j*2:j*2],u=j/steps,settled=u<fraction;
 let lift=(2+7*a+4*kick)*Math.pow(Math.sin(Math.PI*(j+.65)/steps),.65),x=10+unit*j;
 at(x,0,()=>{
 let tip=new Path2D('M0 -'+lift+'L'+(unit*.60)+' -'+lift+'L'+unit+' 0L'+(unit*.60)+' '+lift+'H0L'+(unit*.4)+' 0Z');
 draw(tip,settled?hot:colored(hot,.31),settled?WHITE:colored(WHITE,.67),.85);
 if(j%3===0)dot(unit*.55,0,1.1,WHITE)
 })
 }
 // A forked current travels independently above the steady completion scale.
 for(let j=0;j<2;j++){
 let q=new Path2D();
 for(let x=0;x<=w;x+=2){let u=x/w;let yy=(j?-1:1)*Math.sin(Math.PI*u)*(9+Math.sin(tm*7+u*11+j)*3*edge+4*b[Math.floor(u*29)]);q.lineTo(x,yy)}
 draw(q,null,j?'#ffe298':WHITE,1.3)
 }
 for(let x of [0,w])at(x,0,()=>{path('M-7 0L0 -9 7 0 0 9Z','#261635','#ffe895',1.5);dot(0,0,2.5,WHITE)});
 let t=(tm+P.shift)-(P.strikes||[]).findLast(v=>v<=tm+P.shift);
 if(t>=0&&t<.42)gleam(w*smooth(t/.42),-2,6+4*kick,'#fff9b0')
}
function clam20(i,b,w){
 let c=S.color[i],k=b[32],a=b[34];
 let crest=new Path2D(),wake=new Path2D();
 for(let j=0;j<=60;j++){
 let x=j/60,h=Math.sin(Math.PI*x),y=-15*h*(.38+.55*b[(j*2)%30])+2*Math.sin(tm*6+x*11);
 crest.lineTo(x*w,y);wake.lineTo(x*w,y*.42+9*h)
 }
 draw(wake,null,c,3.7);draw(crest,null,'#fff8dc',1.4);
 for(let j=0;j<11;j++){
  let u=(j+.5)/11,v=b[i?30-2*j:j*2],r=2.3+4.3*v*v+1.5*k;
  let y=Math.sin(u*6-tm*7)*2.5-3*Math.sin(Math.PI*u);
  dot(u*w,y,r,'#231a3e',c,2);dot(u*w,y,r*.62,grad(y-r,r*2,WHITE,c));dot(u*w-r*.19,y-r*.27,1.05,'#ffffe4')
 }
}
function inventory20(i,x){
 let c=S.color[i],n=S.held[i];
 let e=prevOf(P.events.filter(a=>a.kind==='held'&&a.t>=S.t&&a.i===i),tm),d=tm-(e?.t??-5);
 at(x,0,()=>{
  let plate='M-28 -13L-17 -21H18L27 -14V11L16 20H-19L-28 12Z';
  path(plate,grad(-22,44,'#514367','#21152d'),c,1.8);
  at(-15,0,()=>{inkLine('M-2 8Q-12 -3 -5 -8Q0 -11 6 -8Q11 -4 2 8Z',WHITE,1.2,'#ffc440');for(let u of [-1,0,1])line(0,6,u*4,-6,'#5c3215',1.1)});
  text(n,8,-2,21,WHITE,29,1,true);
  for(let j=0;j<8;j++){let x=-17+j*4.8;box(x,13,3.4,2.7,.9,j<Math.min(8,n)?'#ffdd5f':'#776780')}
  if(d<.37)gleam(-14,-11,6*(1-d/.37),WHITE)
 },0,1+.09*Math.exp(-8*d))
}
function modeSide(i,b){
 const sign=i?1:-1,mode=S.mode,col=S.color[i],w=mode==='clam'?128:mode==='zone'?154:198;
 let end=43+w;
 if(!S.muteMeter){
 at(0,0,()=>{
 C.scale(sign,1);C.translate(40,0);
 if(mode==='fish')fish20(i,b,w);
 if(mode==='clam')clam20(i,b,w);
 if(mode==='tower'){
 C.save();C.translate(-14,0);C.scale(sign*(w+6)/(284*P.reach),.83);spectra(i,b);C.restore()
 }
 if(mode==='zone'){
 C.save();C.translate(-28,0);C.scale(sign*w/(190*P.reach),.87);spectra(i,b);C.restore()
 }
 })
 }
 if(P.showRatio)at(0,0,()=>{C.scale(sign,1);C.translate(40,0);chargeRule(i,w,19)});
 if(P.showCount)numberPod(i,sign*(end+33),0);
 if(mode==='clam'){
 inventory20(i,sign*277);if(!i&&S.overtime&&P.timer!=='game'){box(-303,22,55,16,6,'#ffb040',BLACK,1);text('对局加时',-275,30,10,BLACK,51)}

 }
}
function orbitPaint(){
 S.color=curr(tm).color;
 const b=aerate(tm);inkHistory=[b,aerate(Math.max(0,tm-.041)),aerate(Math.max(0,tm-.098))];
 layer('L',()=>crew(0,b));layer('R',()=>crew(1,b));layer('clock',chronometer);
 if(S.mode!=='turf'||P.turfMusic){
  for(let i=0;i<2;i++)layer(i?'right':'left',()=>{C.translate(i?-94:94,-5);modeSide(i,b)});
  layer('icon',()=>{
   C.translate(0,-6);
   let e=prevOf(P.events.filter(v=>v.kind==='action'&&v.t>=S.t),tm),d=tm-(e?.t??-10);
   // Do not pan the anchor to follow the reticle. Limit impact to the illustration.
   let impulse=e?.count||e?.v==='launch'?Math.sin(d*29)*Math.exp(-d*11):0;
   let amp=P.anchorMotion?P.slideLimit*impulse:0;
   
   window.orbitKick=amp;
   let q=S.actionScale||1;C.scale(q,q);glyphV2(b);window.orbitKick=0;
  });
  layer('words',()=>{C.translate(0,-10);voicedWords()})
 }
 layer('dial',ring20);layer('sub',sub20)
}function orbitPanel(sc,s){
 title('比分 / '+modes[sc.mode]);
 if(sc.mode!=='turf'){
 for(let j=0;j<2;j++){num((j?'敌':'我')+'方剩余',sc.score,j);if(['zone','clam'].includes(sc.mode))num((j?'敌':'我')+'方罚时',sc.pen,j);if(sc.mode==='clam')num((j?'敌':'我')+'方持有',sc.held,j)}
 info('队列下方按己方、对方固定显示剩余。细刻度是已完成比例。变化在动作页打点。')
 check('比分数字',P,'showCount');check('进度条',P,'showRatio');check('本段加时',sc,'overtime');
 check('关闭声谱',sc,'muteMeter')
 }
 check('数字翻动',P,'tickMotion');check('图标冲击',P,'anchorMotion');
 num('框内位移',P,'slideLimit',0,6,.5);info('图标外框始终居中。把框内位移设为 0 可固定冲击位置，动作本身继续。')
}
function orbitPlayers(sc,s,a){
 title('实机装备 · '+slotName(slot));let g=document.createElement('div');g.className='grid';
 sc.players.forEach((v,i)=>{let b=button(slotName(i),()=>{slot=i;panel()},i===slot);let pic=document.createElement('canvas');pic.width=110;pic.height=80;pic.style='width:100%;display:block';let c=pic.getContext('2d');if(v.photo&&slotSheet)c.drawImage(slotSheet,128*i+9,128*sc.sourceRow+25,110,80,0,0,110,80);else{c.fillStyle=WHITE;c.font='bold 36px Arial';c.fillText(v.status==='dead'?'×':'◇',40,52)}
 b.prepend(pic);b.style.color=sc.color[+(i>3)];g.append(b)});add(g);
 let key='cell-'+(sc.clipKey||sc.k)+'-'+slot;
 add(row(button('本段换图 / 动图',()=>file('image/*,video/*',f=>attach(key,f))),button('还原原图',()=>{delete media[key];delete P.custom[key];a.photo=!!sc.available?.[slot];refresh()})));
 info(P.custom[key]|| (a.photo?'从本场录像取样。':'没有清晰在场图的槽位可另换图。'));
 if(sc.available?.[slot])check('用本场原图',a,'photo');
 if(!a.photo)select('备用武器',a,'w',kits);
 select('初始状态',a,'status',{up:'在场',dead:'阵亡',ready:'大招就绪',active:'发动'});
 if(sc.mode==='clam')num('本段携带',a,'clams',0,8);
 add(row(...['up','dead','ready','active'].map((v,i)=>button(['复活','阵亡','就绪','发动'][i],()=>event('state',v,slot)))));
 check('独存高光',P,'last');check('阵亡散光',P,'fadeout');num('光效强度',P,'fx',0,2,.05);
 title('本段 · 当前槽');list(P.events,eventName,true,e=>e.kind==='state'&&e.i===slot&&curr(e.t)===sc)
}
function orbitCharge(sc,s){
 title('大招进度 · 本段关键帧');
 check('本场原图',sc,'dialPhoto');
 if(!sc.dialPhoto){select('大招',sc,'special',SPECS);select('副武器',sc,'sub',SUBS)}
 for(let k of ['dial','sub']){let key='cell-'+(sc.clipKey||sc.k)+'-'+k;
 add(row(k==='dial'?'大招图':'副武器',button('换图 / 动图',()=>file('image/*,video/*',f=>attach(key,f))),button('还原',()=>{delete media[key];delete P.custom[key];refresh()})))}
 num('本段起点',sc,'charge',0,100,.1);
 let q={v:+s.charge.toFixed(1)};num('目标电量',q,'v',0,100,.1);
 add(row('跳变',cell('checkbox',null,hold,v=>hold=v),button('记当前帧',()=>event('energy',q.v))));
 add(row(button('蓄满',()=>event('energy',100)),button('发射',()=>event('cast',1)),button('清空',()=>event('energy',0))));
 check('使用期间',sc,'spending');check('满槽 R 提示',P,'rPrompt');check('就绪光环',P,'burst');num('星芒大小',P,'spark',0,2,.05);
 add(row('蓄力色',cell('color',null,P.ringHue,v=>P.ringHue=v)));
 info('实机进度按可见格数估算，精度约一格。发射高光、进度消耗与队员就绪分轨，按本场分别记录。');
 list(P.events,eventName,true,e=>['energy','cast'].includes(e.kind)&&curr(e.t)===sc)
}
async function openOrbit(config){
 await loadSlots();await openSession(config,true,true)
}
