const modes={zone:'真格区域',tower:'真格塔楼',fish:'真格鱼虎',clam:'真格蛤蜊',turf:'占地对战'};
const actions={idle:'游动',dive:'潜墨',rise:'出墨',roll:'鱿鱼滚行',shot:'小枪击倒',snipe:'狙击倒',roller:'滚筒击倒',sub:'副武器击倒',special:'大招击倒',kit:'当前武器击倒',quad:'本人四杀',wipe:'全队团灭'};
const names={L:'我方队列',clock:'时间',R:'对方队列',dial:'能量盘',sub:'副武器',rail:'模式底板',left:'左声谱',right:'右声谱',icon:'动作窗',words:'字幕',extra:'领先 / 个人'};
const slots=['Roller_Heavy_00','Shooter_Normal_00','Shooter_First_00','Shooter_Precision_00','Slosher_Strong_00','Charger_Long_00','Maneuver_Normal_00','Spinner_Standard_00'];
const pose={L:[460,45],clock:[640,49],R:[820,45],dial:[1184,81],sub:[1140,38],rail:[640,116],left:[546,115],right:[734,115],icon:[640,116],words:[640,169],extra:[640,45]};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,v)=>a+(b-a)*v,smooth=x=>(x=clamp(x),x*x*(3-2*x)),tau=Math.PI*2;
function scene(t=0,mode='zone',bg=''){
 return {t,mode,bg,color:['#ffe625','#6741fb'],players:slots.map((w,i)=>({w,status:'up',clams:0,badge:''})),special:'SpUltraShot',sub:'Bomb_Suction',charge:28,me:1,score:[100,100],pen:[0,0],held:[0,0],z1:0,z2:0,zones:1,auto:false,leader:0,position:0,gate:0,gates:'28,63,91',passed:[false,false],carrier:-1,basket:0,pts:0,clock:mode==='turf'?180:300,overtime:false,extra:false}
}
function base(){
 return {version:1,length:18,fps:120,width:1920,style:'mix',timer:'remain',start:290,fx:1,patch:true,atlas:true,glowColor:'#ffed91',glowTint:false,ringHue:'#ff9700',halo:1,spark:1,rPrompt:true,castSweep:1,last:true,fadeout:true,burst:true,scale:1,cover:true,turfMusic:false,vol:1,shift:0,fade:.24,custom:{},layers:Object.fromEntries(Object.keys(pose).map(k=>[k,{x:0,y:0,z:1,on:true}])),scenes:[scene()],events:[],tracks:[],lyrics:[],demo:false}
}
let P=base(),time=0,playing=false,rendering=false;
function prevOf(arr,t){return arr.filter(x=>x.t<=t+1e-7).sort((a,b)=>b.t-a.t)[0]}
function curr(t){return prevOf(P.scenes,t)||P.scenes[0]}
function state(t){
 let scene=curr(t),s=structuredClone(scene),es=P.events.filter(e=>e.t>=s.t&&e.t<=t+1e-7).sort((a,b)=>a.t-b.t);
 let et=s.t,at=s.t;
 function count(to){if(!s.auto||s.mode!=='zone')return;let z=s.z1;if(!z||(s.zones===2&&s.z2!==z)){at=to;return}let n=Math.floor((to-at+.00000001)/.6),i=z-1,q=Math.min(n,s.pen[i]);s.pen[i]-=q;s.score[i]=Math.max(0,s.score[i]-n+q);at+=n*.6}
 for(let e of es){
 let k=e.kind,i=e.i;
 if(k==='state'){s.players[i].status=e.v;s.players[i].at=e.t}
 if(k==='energy'){s.charge=e.v;et=e.t}
 if(k==='weapon')s.players[i].w=e.v;
 if(['sub','special','pts','position','carrier','gate','basket','leader','z1','z2','overtime'].includes(k)){if(k[0]==='z'){count(e.t);at=e.t} s[k]=e.v}
 if(['score','pen','held'].includes(k)){count(e.t);s[k][i]=e.v}
 if(k==='clams')s.players[i].clams=e.v;
 }
 count(t);
 let next=P.events.filter(e=>e.kind==='energy'&&e.t>t+1e-7&&curr(e.t)===scene).sort((a,b)=>a.t-b.t)[0];
 if(next&&!next.hold)s.charge=lerp(s.charge,next.v,clamp((t-et)/(next.t-et)));
 let a=prevOf(P.events.filter(e=>e.kind==='action'&&e.t>=s.t),t);
 let last=P.scenes[P.scenes.indexOf(scene)-1];if(last&&P.fade>0&&t-scene.t<P.fade){
 let k=smooth((t-scene.t)/P.fade);s.color=s.color.map((v,i)=>'#'+[1,3,5].map(j=>Math.round(lerp(parseInt(last.color[i].slice(j,j+2),16),parseInt(v.slice(j,j+2),16),k)).toString(16).padStart(2,'0')).join(''))}
 s.age=a?t-a.t:99;s.act=s.age<1.14?a.v:'idle';s.actKit=a?.w||curr(a?.t??t).players[curr(a?.t??t).me].w;s.t0=t-s.t;
 s.track=prevOf(P.tracks,t);s.lyr=prevOf(P.lyrics,t);s.qAge=t-(prevOf(P.events.filter(e=>e.kind==='action'&&['quad','wipe'].includes(e.v)),t)?.t??-10);
 return s
}
function clockText(t,s){
 if(P.timer==='remain'&&P.mainEnd&&P.length>P.mainEnd){
 let n=Math.max(0,Math.ceil((t<P.mainEnd?P.mainEnd:P.length)-t-1e-7));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 }
 let sec=P.timer==='remain'?P.length-t:P.timer==='up'?t:P.timer==='fixed'?P.start:P.timer==='game'?s.clock-s.t0:P.start-t;
 sec=Math.max(0,P.timer==='up'?Math.floor(sec):Math.ceil(sec-1e-7));
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
let C,tm,S,FX;
const at=(x,y,fn,r=0,z=1)=>{C.save();C.translate(x,y);C.rotate(r);C.scale(z,z);fn();C.restore()};
const grad=(y,h,...cs)=>{let g=C.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
const draw=(p,c,l,w=1)=>{if(c){C.fillStyle=c;C.fill(p,'evenodd')}if(w&&l){C.strokeStyle=l;C.lineWidth=w;C.stroke(p)}};
const box=(x,y,w,h,r,c,l,b)=>{let p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,c,l,b)};
const dot=(x,y,r,c,l,w)=>{let p=new Path2D();p.arc(x,y,r,0,tau);draw(p,c,l,w)};
const path=(d,...a)=>draw(new Path2D(d),...a);
function line(x,y,u,v,c,w=2){C.beginPath();C.moveTo(x,y);C.lineTo(u,v);C.strokeStyle=c;C.lineWidth=w;C.stroke()}
function arc(x,y,r,a,b,c,w=2){C.beginPath();C.arc(x,y,r,a,b);C.strokeStyle=c;C.lineWidth=w;C.stroke()}
function glow(c,n){C.shadowColor=c;C.shadowBlur=n*Math.abs(C.getTransform().a)}
function text(str,x,y,size,c=WHITE,max=400,outline=0,digit=false){
 C.save();C.font=(digit?'':'900 ')+size+'px '+(digit?'"InkDigits","Splatfont 2","Arial Black",':'')+'"Microsoft YaHei UI",sans-serif';C.textAlign='center';C.textBaseline='alphabetic';
 let m=C.measureText(str);y+=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
 if(outline){C.lineWidth=outline;C.strokeStyle='#090913';C.strokeText(str,x,y,max)}
 C.fillStyle=c;C.fillText(str,x,y,max);C.restore()
}
function star(x,y,r,c){at(x,y,()=>path('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10',c),.23,r/10)}
function art(k,x,y,w,col,rot=0){at(x,y,()=>{C.translate(-50,-40);for(let [d,c,l,n] of parts(k,col))path(d,c,l,n)},rot,w/100)}
function plate(x,y,w,h,r=11,c='#101019'){box(x,y+2,w,h,r,'#04040d');box(x,y,w,h,r,grad(y,h,'#24232e',c,'#090910'),'#04040c',1.7);box(x+4,y+1.5,w-8,1.4,.7,'#ffffff21')}
function layer(k,paint,offset=0){
 let l=P.layers[k];if(!l.on)return;
 let [x,y]=pose[k];at(x+l.x,y+l.y+offset,()=>{if(k!=='dial'&&k!=='sub'&&k!=='icon'&&overlay(k,0,0,...({L:[240,61],R:[240,61],rail:[290,55],left:[100,48],right:[100,48],words:[300,36],extra:[120,50],clock:[82,44]}[k]||[90,50])))return;paint()},0,l.z*P.scale)
}
const body='M-29 8Q-28 -4 -10 -24Q-1 -34 7 -27Q29 -3 29 8L21 7L21 24Q17 33 11 27Q5 33 0 27Q-5 33 -11 27Q-17 33 -21 24L-21 7Z';
const octo='M-22 10C-35 -13 -12 -34 7 -27Q36 -23 26 4L20 14Q27 26 16 28Q10 29 6 23Q0 34 -8 25Q-23 33 -21 17Z';
function team(side){
 let col=S.color[side],left=!side,q=S.qAge;
 let solo=P.last&&S.players.slice(side*4,side*4+4).filter(v=>v.status!=='dead').length===1;let tint=P.glowTint?P.glowColor:col;
 
 if(P.cover)plate(-124,-34,248,70,14);else box(-128,-6,256,20,3,BLACK);
 for(let j=0;j<4;j++){
 let i=side*4+j,a=S.players[i],dead=a.status==='dead',ready=a.status==='ready',active=a.status==='active',age=tm-(a.at??-5),p=tm*3.3+i;
 let flash=side===1&&q<1.06?clamp(1-Math.abs(q-.19-j*.07)*3)*FX:0;
 at(-90+j*60,0,()=>{
 if(solo&&!dead&&FX){
 let pulse=.63+.28*Math.sin(tm*8);glow(tint,FX*(12+10*pulse));
 dot(0,0,30,tint,WHITE,1.5);arc(0,0,34,tm*4,tm*4+3,tint,3);glow(BLACK,0);
 for(let b=0;b<5;b++)star(Math.cos(tm*3+b*1.25)*34,Math.sin(tm*3+b*1.25)*32,3+b,WHITE)}
 if(P.fadeout&&dead&&age<.62){glow(col,FX*11);for(let b=0;b<8;b++)at(0,0,()=>dot(13+age*53,0,4*(1-age/.62),col),b*.78);glow(BLACK,0)}
 if(flash){glow('#ffec64',14*flash);box(-29,-30,58,60,15,'rgba(255,239,87,'+.65*flash+')');glow(BLACK,0)}
 if((ready||active)&&!dead){glow(col,11);dot(0,-2,26,col);glow(BLACK,0)}
 let d=a.octo?octo:body;
 path(d,dead?'#0a0a10':grad(-30,58,ready?'#ffffff':col,col,col),dead?'#000000':'#161020b3',1.2);
 C.save();C.clip(new Path2D(d));C.fillStyle=grad(-30,60,'#ffffff40','#00000000','#140b303e');C.fillRect(-33,-32,68,65);
 if(ready||active){let u=((tm*61+i*15)%120)-63;at(u,0,()=>box(-7,-47,14,94,3,'#fff9'),.44)}
 C.restore();
 if(!dead){
 if(!overlay('p'+i,0,0,55,44)&&!drawSheet(a.w))art(a.w,0,0,56,['#ffde56','#ff49b7','#fff9d8','#f1eeca','#9f96bf','#94ff7c','#33dbe9','#fa8126'][i],j===0?.24:-.31);
 if(ready){star(18,-16,8+4*Math.sin(p),WHITE);star(-19,9,6-3*Math.sin(p),WHITE)}
 if(active){arc(0,-1,26,p,p+4.5,WHITE,3);star(-12,-23,8,WHITE)}
 if(a.badge)text(a.badge,9,18,13,'#ff4881',31,3);
 if(S.mode==='fish'&&S.carrier===i)at(0,12,()=>{dot(0,0,14,'#e4ad28',WHITE,1.6);anchor(0,0,10,WHITE)});
 if(S.mode==='clam'&&a.clams>0)at(0,18,()=>{
 let n=Math.min(a.clams,7);
 if(a.clams>=8){at(0,0,()=>{box(-15,-7,30,15,7,'#d47c44',WHITE,2);line(-8,0,8,0,WHITE);for(let d of [-5,0,5])line(d,-3,d,3,WHITE,1)},-.25)}
 else for(let k=0;k<n;k++){let x=(k-(n-1)*.5)*6;dot(x,0,5,'#eed343',BLACK,1.4);line(x-2,-3,x+2,2,'#896000',1.3)}
 })
 }else{
 let u=smooth(age/.11),v=smooth((age-.046)/.13);
 for(let [r,f]of [[1,u],[-1,v]]){line(-21,-22*r,-21+42*f,(-22+44*f)*r,BLACK,12);line(-21,-22*r,-21+42*f,(-22+44*f)*r,flash?'#fffbc4':age<.2?'#fff':'#979599',8)}
 if(age<.35)for(let k=0;k<7;k++)at(0,0,()=>dot(24+28*age,0,(1-age/.35)*3,col),k*.9);
 }
 },0,1+FX*.13*Math.sin(clamp(age/.32)*Math.PI))
 }
 if(side===1&&q<1.15&&FX){C.save();C.globalAlpha*=Math.min(1,FX*.88)*(1-smooth((q-.6)/.5));glow('#ffcc14',8);let xx=lerp(-128,128,smooth(q/.68));star(xx,-24,15,'#ffffda');line(-111,31,xx,31,'#fff8ad',3);C.restore()}
}
function clock(){
 let str=clockText(tm,S),ot=P.timer==='game'&&S.overtime;
 path('M-43 -22Q0 -25 43 -21L42 25L-42 22Z',BLACK,'#080710',2);
 text(ot?'时间延长!':str,0,0,ot?19:30,ot?'#ff992b':str.startsWith('0:')&&P.timer==='game'?'#e9fc4a':WHITE,76,1.4,!ot)
}
function extra(){
 if(S.mode!=='turf'&&S.leader)at(S.leader===1?-358:358,-1,()=>{box(-52,-24,104,49,11,grad(-22,44,'#f7ff9e','#baff39'),WHITE,1);text('领先!',0,0,24,BLACK,80)},S.leader===1?-.19:.19);
 if(S.mode==='turf'&&P.cover)plate(360,-12,118,57,14);
 if(S.mode==='turf')text(String(S.pts).padStart(4,'0')+'p',418,11,33,WHITE,105,3,true);
 if(S.mode==='clam'){if(P.cover)plate(402,-30,71,83,16);dot(436,6,23,BLACK);text(S.players[S.me].clams,436,6,26,S.color[0],33,0,true);dot(459,38,11,BLACK);text('A',459,38,13)}
}
function dial(){
 let pct=clamp(S.charge/100),col=S.color[0],full=pct>=.9999,p=tm;
 let drain=P.events.find(e=>e.t>tm&&e.t<=tm+1.2&&e.kind==='energy'&&e.v<30&&e.v<S.charge&&!e.hold&&curr(e.t)===curr(tm));
 let burst=prevOf(P.events.filter(e=>e.kind==='cast'&&e.t>=S.t),tm),dt=tm-(burst?.t??-8);
 if(P.burst&&FX){
 if((full||drain)&&P.spark){glow(col,11*FX);for(let i=0;i<12;i++){let r=66+6*Math.sin(p*6+i);star(Math.cos(i*.524+p)*r,Math.sin(i*.524+p)*r,P.spark*(2+(1+Math.sin(p*8+i))*3),i%2?col:WHITE)}glow(BLACK,0)}
 if(dt<.85*P.castSweep){C.save();C.globalAlpha*=1-dt/(.85*P.castSweep);glow(col,14*FX);for(let i=0;i<16;i++)at(0,0,()=>line(60+dt*32,0,76+dt*(i%2?62:44),0,i%2?col:WHITE,3),i*.393+.6*dt);C.restore()}}
 if(full&&P.halo){glow(P.glowTint?P.glowColor:col,12*FX*P.halo);arc(0,0,64+Math.sin(p*5)*1.6,p,p+5.7,'#ffeefbca',2);glow(BLACK,0)}
 dot(0,0,63,'#090813');dot(0,0,60,grad(-64,122,'#2b2532','#100d18','#090910'),'#3b3141',1);
 const parts=27;
 for(let i=0;i<parts;i++){
 let a=-1.54+i*4.7/parts,b=a+.125,amount=clamp(pct*parts-i);
 C.lineCap='butt';arc(0,0,48,a,b,'#28232f',16);
 if(amount>0){let g=C.createRadialGradient(0,0,39,0,0,57);g.addColorStop(0,full?'#fff49a':P.ringHue);g.addColorStop(.48,full?'#ffffff':'#ffdc18');g.addColorStop(1,full?col:P.ringHue);glow(full?col:P.ringHue,3*FX);arc(0,0,48,a,a+.125*amount,g,16);glow(BLACK,0)}
 }C.lineCap='round';
 if(full)at(0,0,()=>{line(0,-58,0,33,WHITE,2);star(0,-52,8,WHITE)},p*3)
 if(P.burst&&pct>.01){let theta=-1.54+4.7*pct;glow('#ffb51b',9*FX);star(48*Math.cos(theta),48*Math.sin(theta),6+2*Math.sin(p*11),WHITE);glow(BLACK,0)}
 if(!overlay('dial',-4,-1,61,57)){
 let k=S.mode==='fish'&&S.me===S.carrier?'fish':S.special;
 if(k==='fish')anchor(-4,0,23,'#ffdb56');else art(k,-5,-2,60,full?col:'#27b6b1',-.68+.04*Math.sin(tm*4))
 }
 if(full&&P.rPrompt){
 let last=prevOf(P.events.filter(e=>e.kind==='energy'&&e.t>=S.t&&e.v>=99.99),tm),u=clamp((tm-(last?.t??S.t))/.14);
 at(-114-10*(1-u),39,()=>{C.globalAlpha*=u;glow('#fffc99',FX*6*(1-u));text('蓄力完成!',0,0,22,WHITE,110,3)},-.04,1+.12*Math.sin(Math.PI*u));dot(55,48,16,'#15141c',WHITE,1.6);text('R',55,48,18,WHITE);text('按下',56,26,13,WHITE,38,3)}
}
function anchor(x,y,z,col){at(x,y,()=>{dot(0,-7,3,null,col,2.6);line(0,-4,0,10,col,2.6);line(-5,-1,5,-1,col,2.6);path('M-10 1Q-10 8 0 10Q10 8 10 1L6 4M-10 1L-6 4',null,col,2.6)},0,z/11)}
function sub(){dot(0,0,21,grad(-22,40,'#fbff79','#f2fb12'),'#181610',1.5);if(!overlay('sub',0,0,32,31))art(S.sub,0,0,31,BLACK)}
