function original(){
 let [l,r]=S.color,m=S.mode;
 if(m==='turf')return;
 if(m==='zone'||m==='clam'){
 if(P.cover)plate(-127,-33,254,65);
 for(let i of [0,1]){
 let x=i?76:-76,z=m==='zone'&&S.z1===i+1&&(S.zones===1||S.z1===S.z2)||m==='clam'&&S.basket===i+1,col=S.color[i];
 at(x,0,()=>{box(-37,-28,74,55,14,z?col:BLACK,'#08071155',2);text('剩余',0,-18,13,z?WHITE:col,45,1.1);text(S.score[i],0,7,32,z?WHITE:col,62,2,true);
 if(S.pen[i]){box(-34,32,68,32,13,'#0e0c1df7');text('+'+S.pen[i],0,48,22,WHITE,60,1,true)}},i?-.04:.04);
 if(m==='clam'){box((i?277:-277)-32,-16,64,34,15,col,BLACK,2);text(S.held[i],i?277:-277,0,25,WHITE,52,2,true)}
 }
 if(m==='clam'){dot(0,0,22,BLACK);if(S.basket)arc(0,0,18,-1.57,3.15,S.color[S.basket-1],6);anchor(0,0,12,WHITE)}
 else for(let j=0;j<S.zones;j++){let y=j*39,z=j?S.z2:S.z1;
 box(-32,y-18,64,36,8,z?S.color[z-1]:BLACK,'#ffffff52',1.5);
 if(!z){box(-31,y-16,10,32,5,l);box(21,y-16,10,32,5,r)}
 anchor(0,y,12,WHITE)}
 }else{
 let fish=m==='fish';
 if(P.cover)plate(-315,-6,630,40,14);
 for(let j=-32;j<=32;j++){let x=j*9;dot(x,14,2.6,j<0?r:l,'#16121e',1)}
 for(let i of [0,1]){
 let side=i?-1:1,k=S.color[i],x=(100-S.score[i])*2.96*side;
 dot(side*297,14,12,BLACK);dot(side*297,14,6,k);
 for(let d of S.gates.split(',').map(Number).filter(v=>v>0&&v<100).slice(0,fish?1:4)){
 let xx=d*side*2.96;if(fish){if(!S.passed[i])at(xx,14,()=>path('M-14 8L-9 -8H9L14 8Z',k,WHITE,1.5))}
 else{box(xx-10,4,20,20,1,BLACK,k,2);for(let a of [-4,4])for(let b of [-4,4])box(xx+a-3,14+b-3,6,6,1,k)}
 }
 if(S.score[i]<100){x=side*Math.max(Math.abs(x),38);
 line(x,24,x,42,k,2);if(P.cover)plate(x-37,33,74,56,18);box(x-30,41,60,45,17,k,'#120f1b',1.5);text('剩余',x,48,12,WHITE,38,2);text(S.score[i],x,69,26,WHITE,48,2,true)}
 }
 let x=S.position*2.96,col=S.carrier>=0?S.color[+(S.carrier>3)]:'#d7b94a';
 dot(x,14,14,col,WHITE,2);if(S.gate)text(S.gate,x,14,16,WHITE,21,2,true);else anchor(x,14,10,WHITE)
 }
}
function bands(t){
 if(analysis){let n=Math.floor((t+P.shift)*120),i=n*26;
 if(n<0||i>=analysis.length)return Array(26).fill(0);
 return Array.from(analysis.subarray(i,i+26),v=>clamp(v*P.vol))}
 if(!P.demo)return Array(26).fill(0);
 return Array.from({length:26},(_,i)=>{let q=t*2.48+i*.018;return clamp((.21+.17*Math.sin(t*11+i*.5)+.08*Math.cos(i*3+t*21)+.8*Math.exp(-5*(q%1)))*P.vol)})
}
let B;
function morph(s){
 let wide=['tower','fish'].includes(s.mode),clam=s.mode==='clam',off=s.mode==='turf'&&!P.turfMusic;
 return [wide?298:clam?242:141,wide?12:0,off?0:1,+(s.mode==='tower'),+(s.mode==='fish'),+clam]
}
function mix(){
 let now=morph(S),prev=morph(prevOf(P.scenes,S.t-.0001)||S),z=smooth(S.t0/Math.max(.001,P.fade));
 let [W,y,alpha,tower,fish,clam]=now.map((x,i)=>lerp(prev[i],x,z));
 if(!alpha)return;C.save();C.globalAlpha*=alpha;
 const track=S.track,dt=track?tm-track.t:99,caption=track&&dt<(track.len||3);
 layer('rail',()=>{
 if(P.cover){plate(-W-3,-31,2*W+6,63,16)}
 else{plate(-W,-24,W-23,48,14);plate(23,-24,W-23,48,14)}
 for(let i=0;i<2;i++){let u=i?1:-1,col=S.color[i];
 if(tower>.02)at(0,0,()=>{C.globalAlpha*=tower;for(let j=1;j<5;j++){let x=u*(34+(W-36)*j/4);box(x-6,18,12,12,2,BLACK,col,1.7);box(x-2,22,4,4,0,col)}});
 if(fish>.02)at(0,0,()=>{C.globalAlpha*=fish;for(let j=0;j<9;j++){let x=u*(33+(W-52)*j/8);path('M'+x+' 22l'+(u*6)+' 4 '+(-u*6)+' 3',null,col,2)}at(u*(W-4),0,()=>path('M-12 14L-7 -11H7L12 14Z',BLACK,col,3))});
 if(clam>.02)at(u*(W-5),0,()=>{C.globalAlpha*=clam;dot(0,0,24,BLACK,col,2);for(let j=0;j<7;j++)arc(0,0,16,-1.55+j*.9,-1.55+j*.9+.73,col,B[5+j]*5+1);star(0,0,7+5*B[24],WHITE)})
 }
 },y);
 for(let side of [0,1]){
 let u=side?1:-1,sign=side?'right':'left',col=S.color[side],span=W-46-16*clam;
 layer(sign,()=>{
 C.translate(u*((span/2+39)-94),0);let w=span/22;
 C.save();C.globalAlpha*=caption?.22:1;
 if(!P.cover)box(-span/2-4,-22,span+8,44,12,'#101018');
 let peak=B[24+side];
 let points=[];for(let j=0;j<22;j++){let x=(j-10.5)*w*u,v=B[side?23-j:j];points.push([x,Math.sin(j*.46-tm*8)*peak*4-v*14-3])}
 C.beginPath();points.forEach(([x,y],i)=>i?C.lineTo(x,y):C.moveTo(x,y));C.strokeStyle=col+'99';C.lineWidth=1.3;C.stroke();
 for(let j=0;j<22;j++){
 let x=(j-10.5)*w*u,v=B[side?23-j:j],h=1.1+v*15+peak*(1-j/26)*5;
 let base=3*Math.sin(j*.43-tm*6)*peak+fish*Math.sin(j*.66+tm*7)*3;
 if(j%4===0)glow(col,FX*5*v);
 box(x-w*.34,base-h,w*.68,2*h,Math.min(1.6,w*.31),grad(-h,2*h,WHITE,col,col));
 glow(BLACK,0);
 if(v>.35)box(x-w*.34,base-h-3,w*.68,1.5,.5,WHITE)
 }
 if(peak>.12){glow(col,FX*8);let a=span*.48*peak;line(-a,20,a,20,col,1.6);glow(BLACK,0)}
 C.restore();
 if(caption){let k=side?track.artist:track.title;if(k){C.save();C.globalAlpha*=smooth(dt/.13)*(1-smooth((dt-(track.len||3)+.35)/.35));text(k,0,0,18,WHITE,span,4);C.restore()}}
 },y);
 }
 layer('icon',icon,y);
 C.restore()
}
function icon(){
 let col=S.color[0],c2=S.color[1],age=S.age,id=S.act,go=id!=='idle',v=go?Math.exp(-age*6):0;
 glow(col,FX*(3+14*v));box(-34,-27,68,54,14,'#070810',grad(-27,54,col,c2),2);glow(BLACK,0);
 C.save();let clip=new Path2D();clip.roundRect(-32,-25,64,50,12);C.clip(clip);
 for(let j=0;j<11;j++)at(-44+((j*9+tm*9)%95),0,()=>{line(-7,-31,10,34,'#262533',j%4===0?5:1.6)});
 for(let j=0;j<5;j++)dot(-31+(j*17+tm*21)%62,19-(j*11+tm*15)%39,1,'#ffffff66');
 if(!overlay('icon',0,0,57,42)){
 if(['dive','rise','roll','idle'].includes(id)){
 let k=go?clamp(age/.86):0,yy=id==='roll'?-9*Math.sin(Math.PI*k):id==='dive'?lerp(-9,12,smooth(k)):id==='rise'?lerp(12,-7,smooth(k)):3*Math.cos(tm*5);
 for(let i=0;i<2;i++)for(let j=-23;j<23;j++)line(j,14+i*4+2*Math.sin(j*.32+tm*8),j+1,14+i*4+2*Math.sin((j+1)*.32+tm*8),i?c2:col,1.7);
 if(id==='roll')arc(0,-2,21,age*8,age*8+4.4,col,2.7);
 at(0,yy-3,()=>{let q=1+Math.sin(tm*12)*.09;C.scale(1/q,q);path('M0 -17Q9 -12 16 2L10 1Q12 9 7 13L4 7 0 13 -4 7 -7 13Q-11 9 -10 1L-16 2Q-10 -12 0 -17Z','#090914',WHITE,2.6)},id==='roll'?smooth(k)*tau:id==='dive'?Math.PI+.16:Math.sin(tm*5)*.26)
 }else if(id==='quad'){let v=smooth(age/.18);at(0,0,()=>{text('×4',0,0,32,WHITE,48,2,true);star(21,-13,6+2*Math.sin(age*9),col)},-.09,.68+.32*v)}else if(id==='wipe'){
 for(let j=0;j<4;j++){let x=(j-1.5)*14,yy=Math.sin(age*9-j)*3;at(x,yy,()=>{line(-5,-8,5,8,WHITE,3.6);line(-5,8,5,-8,col,3.6)},0,.8+.4*Math.sin(age*6-j))}
 }else{
 let key={shot:'Shooter_Normal_00',snipe:'Charger_LongScope_00',roller:'Roller_Normal_00',sub:S.sub,special:S.special,kit:S.actKit}[id]||S.actKit;
 let bounce=Math.sin(age*20)*Math.exp(-5*age);
 at(-1-bounce*6,0,()=>{C.translate(-50,-40);C.setLineDash([300,320]);C.lineDashOffset=300*(1-smooth(age/.145))-tm*.01;path(form(key),'#090913',WHITE,4.4)},-.24-.6*bounce+.055*Math.sin(age*8),.5+.12*v);
 star(22,-9,Math.max(0,11*v+3+Math.sin(age*14)*2),col);
 for(let j=0;j<3;j++){let x=-28+(tm*54+j*5)%15;line(x,-8+j*7,x+6,-10+j*7,col,1.8)}
 }
 }C.restore()
}
function words(){
 let a=S.lyr;if(!a||!a.text||tm>=a.t+a.len)return;
 C.save();let u=clamp((tm-a.t)/a.len);C.globalAlpha*=Math.min(1,(tm-a.t)*10,(a.t+a.len-tm)*10);
 let yy=P.style==='game'?40:P.patch?38:24;
 let w=clamp(a.text.length*21+32,96,480);
 box(-w/2,yy-17,w,34,12,'#090914ed');text(a.text,0,yy,20,WHITE,w-16);
 C.beginPath();C.rect(-w/2,yy-18,w*u,36);C.clip();text(a.text,0,yy,20,S.color[0],w-16);C.restore()
}
function render(canvas,t){
 C=canvas.getContext('2d');tm=t;S=state(t);FX=P.fx;B=bands(t);
 C.setTransform(canvas.width/1280,0,0,canvas.width/1280,0,0);C.clearRect(0,0,1280,720);C.lineCap=C.lineJoin='round';
 if(P.style==='live'){liveTop();return}
 layer('L',()=>team(0));layer('R',()=>team(1));layer('clock',clock);
 layer('extra',extra);
 if(P.cover&&P.style==='mix'&&P.layers.rail.on&&S.mode!=='turf'&&P.patch){
 if(S.mode==='fish'||S.mode==='tower'){plate(325,84,630,49,12);for(let i=0;i<2;i++)if(S.score[i]<100)plate(595+(i?-1:1)*Math.max(38,(100-S.score[i])*2.96),121,90,58,16)}
 if(S.mode==='clam'){for(let x of [363,917])plate(x-36,91,72,44);if(S.basket)plate(610,143,60,32)}
 for(let i=0;i<2;i++)if(S.pen[i])plate((i?716:564)-35,140,70,36)
 if(S.mode==='zone'&&S.zones===2)plate(603,129,74,44)
 }
 if(P.style==='game')layer('rail',original,['fish','tower'].includes(S.mode)?-26:-2);else {mix();accents()}
 layer('words',words);layer('dial',dial);layer('sub',sub)
}

function accents(){
 if(!P.patch||!P.cover||!P.layers.rail.on||S.mode==='turf')return;
 let col=S.color;
 function meter(x,y,width,i){
 for(let j=0;j<8;j++){
 let v=B[j+i*9],u=j/8,dx=width*(u-.425);
 box(x+dx-2,y-1-3*v,4,2+6*v,1,grad(y-6,11,WHITE,col[i]))
 }}
 if(['tower','fish'].includes(S.mode)){
 for(let i of [0,1])if(S.score[i]<100)meter(640+(i?-1:1)*Math.max(38,(100-S.score[i])*2.96),170,68,i)
 }else{
 if(S.mode==='clam'){for(let i of [0,1])at(i?930:350,113,()=>{dot(0,0,6,col[i]);arc(0,0,11,tm*4,tm*4+4*B[24+i]+.3,WHITE,2)})}
 for(let i of [0,1])if(S.pen[i])meter(i?716:564,162,52,i);
 if(S.mode==='zone'&&S.zones===2)meter(640,162,60,0);
 if(S.mode==='clam'&&S.basket)meter(640,164,48,S.basket-1)
 }
}