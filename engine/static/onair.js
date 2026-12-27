// Native kit view. The eight player silhouettes, live charge, sub and special
// are sampled from the corresponding game frame in the lower video track.
let audioMap=null, inkHistory=[];
function aerate(t){
 if(audioMap){
 let f=clamp(Math.round((t+P.shift)*120),0,audioMap.length-1);
 return audioMap[f].map(x=>clamp(x*P.vol/255))
 }
 const b=bands(t);
 let out=Array.from({length:32},(_,j)=>b[Math.round(j*23/31)]);
 function av(i,j){return out.slice(i,j).reduce((x,y)=>x+y,0)/(j-i)}
 return out.concat(clamp(b[24]*.83+av(0,5)*.4),av(6,19),clamp(b[25]*.8+av(19,31)*.35))
}
function inkStar(x,y,s,c){at(x,y,()=>{path('M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11',c)},.17,s/10)}
function colored(w,a){let n=parseInt(w.slice(1),16);return 'rgba('+[(n>>16)&255,(n>>8)&255,n&255,clamp(a)].join(',')+')'}
function ribbon(i,b){
 // Compressed bass attacks push the ridge out. High-frequency details leave a fine second wake.
 const sign=i?1:-1,col=S.color[i],kick=b[32],vox=b[33],air=b[34],u=tm,far=S.mode==='tower'||S.mode==='fish',size=(P.reach||1)*(far?284:226);
 let other=i?'#ffdef5':'#affffd';
 C.scale(sign,1);C.translate(22,0);if(S.mode==='zone'&&P.calm?.some(q=>tm>=q[0]&&tm<q[1]))C.scale(1,.84);
 function sample(x,lag=0){
  let j=(i?30-24*x:1+24*x),aa=inkHistory[lag]||b;let m=Math.floor(j);return lerp(aa[m],aa[m+1],j-m)
 }
 function wave(x,d){
  let s=Math.sin,f=Math.pow(Math.max(0,s(Math.PI*x)),.68),m=sample(x,d);
  let a=1.4+f*(2.2+12*m*m+10*kick**2+2*vox);
  let y=(s(9*x-u*4.4+i*1.6+d*.43)*(3+3*vox)+s(x*19-u*9.5-d*.22)*1.6+s(32*x+u*6)*air)*f;
  return [x*size,y,a]
 }
 function stripe(r,d,ph=0){
 let path=new Path2D();
 for(let j=0;j<=100;j++){
 let x=j/100,[xx,y,h]=wave(x,d);let yy=y+h*r*(.73+.27*Math.sin(12*x+ph+tm*3.2));if(j)path.lineTo(xx,yy);else path.moveTo(xx,yy)
 }return path}
 let band=new Path2D();
 for(let j=0;j<=100;j++){let [x,y,h]=wave(j/100,0);if(j)band.lineTo(x,y-h);else band.moveTo(x,y-h)}
 for(let j=100;j>=0;j--){let [x,y,h]=wave(j/100,1);band.lineTo(x,y+h*.78)}band.closePath();
 let fill=grad(-18,35,col,colored(col,.96),colored(col,.62),colored(col,.24));
 glow(col,(4+7*kick)*FX);draw(band,fill,'#19132a73',2);glow(BLACK,0);
 C.save();C.clip(band);
 // Interlaced light filaments on a fluid ink surface.
 for(let j=0;j<10;j++){
 let linePath=stripe((j-4.5)/4.5,j%3,.4*j);
 draw(linePath,null,j%3?'#ffffff4d':'#200c5990',.72)
 }
 for(let j=0;j<53;j++){
 let x=(j+.5)/53,[xx,y,h]=wave(x,0),f=sample(x),y1=y-h*.78;
 line(xx,y1,xx-1.6,y+h*(f*.8-.14),colored(WHITE,.13+.42*f),.85);
 }
 C.restore();
 let ahead=stripe(-.98,0),rear=stripe(.89,2,1.5);
 draw(ahead,null,col,3.1);draw(ahead,null,WHITE,1.25);
 draw(rear,null,col,2.1);draw(stripe(.3,2,1),null,'#fff9eac9',.95);
 for(let j=0;j<3;j++){
 let t0=tm-j*.023,rr=inkHistory[j]?.[32]??kick;
 let x=(t0*1.36+j*.018)%1;if(x<0)continue;
 let [xx,y,h]=wave(x,1);C.save();C.globalAlpha*=rr*.8;
 line(xx-11,y-h*.22,xx+8,y-h*.38,WHITE,1.4);C.restore()
 }
 // Separate attacks, timed from the track rather than a free-running beat clock.
 let peaks=P.strikes||[];for(let j=peaks.length-1;j>=0;j--){
 let dt=tm+P.shift-peaks[j];if(dt<0)continue;if(dt>.55)break;
 let x=1-(1-dt/.55)**2,[xx,y,h]=wave(x,0);C.save();C.globalAlpha*=1-(dt/.55)**2;
 glow(col,7*FX);inkStar(xx,y-h*.42,5.3*(1-dt),WHITE);glow(BLACK,0);
 for(let c=0;c<5;c++){let [v,yy,hh]=wave(Math.max(0,x-c*.019),1);dot(v,yy-hh*(.25+.16*c),1.6-c*.22,WHITE)}
 C.restore()
 }
 for(let j=0;j<2;j++){
  let pp=new Path2D();
  for(let n=0;n<=75;n++){let x=n/75,[xx,y,h]=wave(x,j+1),yy=y+Math.sin(18*x+u*6+2*j)*h*(.7+air*.48);if(n)pp.lineTo(xx,yy);else pp.moveTo(xx,yy)}
  draw(pp,null,j?other:WHITE,j?1:.68)
 }
 for(let j=0;j<12;j++){
 let x=(.032+j*.144+u*.29)%1,[xx,y,h]=wave(x,0);let y2=y-(h+1.2+(j%4)*air*3)*(j%2?1:-1);
 dot(xx,y2,.55+sample(x)*1.13,j%3?col:WHITE)
 }
 let ex=size-3;at(ex,0,()=>{if(S.mode==='tower'){box(-4,-4,8,8,1,col,WHITE,1.1);box(-1.4,-1.4,2.8,2.8,0,WHITE)}
 else if(S.mode==='clam'){dot(0,0,5,col,WHITE,1.4);arc(0,0,7,tm*5,tm*5+air*4,col,2)}
 else inkStar(0,0,4+3*air,WHITE)},.65)
}
function studioAction(b){
 let age=S.age,id=S.act,v=age>1?0:Math.exp(-6*age),turn=id==='roll',hit=['kit','shot','snipe','roller','special','sub','quad','wipe'].includes(id);
 let e=prevOf(P.events.filter(x=>x.kind==='action'&&x.t>=S.t),tm),n=e?.count||0,col=S.color[0],hot=n>=4?'#fff16b':col;
 if(!e||e.t<S.t-.00001){id='idle';age=99;n=0;v=0;turn=hit=false}else if(e?.v==='special'&&S.k===15&&age<1.85){id='special';hit=true}
 let a=clamp(age/.41);
 at(0,0,()=>{
 let shape='M-26 -7 Q-24 -21 -6 -21 L16 -20 Q27 -20 25 -6 L27 9 Q25 20 14 20 L-14 21 Q-29 20 -26 7Z';
 glow(hot,6*FX);path(shape,grad(-20,40,'#38314a','#141323','#2e233b'),hot,2.6);glow(BLACK,0);
 path('M-21 -14Q-1 -21 19 -16',null,'#ffffff9a',1.4);
 if(!overlay('icon',0,0,43,32)){
 if(hit){
 let k=({snipe:'Charger_LongScope_00',roller:'Roller_Normal_00',special:'SpUltraShot',sub:'Bomb_Splash',kit:S.actKit})[id]||'Shooter_Normal_00';
 let rot=id==='special'?-.65:-.24;
 at((n>1?-6:0)-v*3,0,()=>{C.translate(-50,-40);path(form(k),null,hot,10);path(form(k),null,WHITE,5.8)},rot-.35*v,(id==='special'?.32:n>1?.34:.39));
 if(n>1)text('×'+n,14,6,14,n===4?'#fff672':WHITE,23,3,true);
 else inkStar(17,-7,4.5+4*v,WHITE);
 }else{
 let yy=turn?-5*Math.sin(Math.PI*a):id==='dive'?lerp(-5,4,smooth(a)):id==='rise'?lerp(6,-3,smooth(a)):Math.sin(tm*6)*1.5;
 if(id==='vault'){
 at(-2,-1,()=>path('M-16 5Q-9 -17 4 -9Q10 -6 16 7',null,hot,2.4));at(-15+30*a,4-12*Math.sin(a*Math.PI),()=>{dot(0,0,4,WHITE);inkStar(1,-6,3,WHITE)});line(-15,9,15,9,WHITE,2)
 }else{
 if(turn){arc(0,0,16,age*10,age*10+3.9,hot,2.2);inkStar(15*Math.cos(age*10),15*Math.sin(age*10),4,WHITE)}
 at(0,yy-1,()=>path('M0 -13Q10 -6 12 2L8 1 8 9 4 7 0 11 -4 7 -8 9 -8 1 -12 2Q-8 -8 0 -13Z',null,WHITE,2.1),turn?smooth(a)*tau:id==='dive'?Math.PI+.2:.12*Math.sin(6*tm));
 for(let j=-17;j<17;j++)line(j,12+1.5*Math.sin(j*.31+tm*8),j+1,12+1.5*Math.sin((j+1)*.31+tm*8),hot,1.7)
 }
 }
 }
 },-.03,1+.13*v+.025*b[32]);
 if(hit&&age<.45){C.save();C.globalAlpha*=1-smooth(age/.45);for(let j=0;j<8;j++)at(0,0,()=>{dot(27+age*35,0,1.9,j%2?hot:WHITE)},j*tau/8+age);C.restore()}
}
function liveWords(){
 let a=S.lyr,track=S.track;let isSong=track&&tm-track.t<track.len;if(!isSong&&(!a||tm-a.t>=a.len||!a.text))return;
 a=isSong?track:a;let age=tm-a.t,ratio=clamp(age/a.len);
 let q=S.color[0],u=S.color[1];C.save();
 let f=Math.min(1,(age+.012)/.115,(a.len-age)/.14);C.globalAlpha*=clamp(f);
 C.translate(0,(1-smooth(f))*3);
 if(isSong){
 let title=a.title,by=a.artist;
 C.transform(1,0,-.09,1,0,0);
 C.font='italic 1000 19px Arial';let w=Math.min(192,C.measureText(title).width+12);
 C.shadowColor='#0009';C.shadowBlur=5;C.shadowOffsetY=2;
 text(title,-52,0,20,WHITE,184,4);text(by,103,0,16,'#fff683',86,3.5);
 line(54,-9,49,8,WHITE,2.7);
 glow(BLACK,0);inkStar(-164,0,6,q);inkStar(161,0,5,u)
 }else{
 let str=a.text;C.font='900 23px "Yu Gothic","Microsoft YaHei UI",Arial';C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';
 let w=C.measureText(str).width;let ysize=S.mode==='zone'?.87:.96;C.scale(Math.min(ysize,450/w),ysize);
 let marks=a.marks||[],progress=ratio;
 if(marks.length>1){
 let j=marks.findIndex(v=>age<v);
 if(j<0)progress=1;
 else {let f=clamp((age-marks[j-1])/(marks[j]-marks[j-1]));let stops=str==='Stay with me'?[0,.38,.77,1]:marks.map((_,i)=>i/(marks.length-1));progress=lerp(stops[j-1],stops[j],f)}
 }
 C.shadowColor='#070812ab';C.shadowBlur=5;C.shadowOffsetY=2;C.lineWidth=4;C.strokeStyle='#131227';C.strokeText(str,0,0);C.shadowBlur=0;C.shadowOffsetY=0;
 C.fillStyle=WHITE;C.fillText(str,0,0);C.save();C.beginPath();C.rect(-w/2-4,-18,4+(w+4)*progress,38);C.clip();
 C.fillStyle=grad(-10,25,'#fffcd5','#fffb77','#ffe34e');C.fillText(str,0,0);C.restore();
 if(progress<1)inkStar((progress-.5)*w,14,3.7,'#fffdab');
 }
 C.restore()
}
function liveTop(){
 S.color=curr(tm).color;const b=aerate(tm),col=S.color[0];inkHistory=[b,aerate(Math.max(0,tm-.041)),aerate(Math.max(0,tm-.098))];
 if(P.glass){glassUI();return}if(P.orbit){orbitPaint();return}
 layer('clock',()=>{path('M-46 -22L44 -23L45 25L-46 23Z',grad(-24,50,'#241f33','#12101c','#202031'));text(clockText(tm,S),0,0,30,WHITE,75,1,true);let duration=P.mainEnd&&tm<P.mainEnd?P.mainEnd:P.length;let w=75*clamp(1-(P.mainEnd&&tm>=P.mainEnd?(tm-P.mainEnd)/Math.max(.01,P.length-P.mainEnd):tm/duration));line(-37,19,-37+w,19,col,2.2)});
 // Optional replacements always read the same timeline as the source.
 for(let i=0;i<8;i++){
 let x=S.centers?.[i]||[370,430,490,550,730,790,850,910][i],side=i>3?1:0,layer=P.layers[side?'R':'L'];if(!layer.on)continue;
 if(media['p'+i])at(x+layer.x,45+layer.y,()=>{path(body,S.color[side]);overlay('p'+i,0,0,54,39)},0,layer.z*P.scale);
 let event=prevOf(P.events.filter(e=>e.kind==='action'&&e.targets?.includes(i-4)&&e.t>=S.t),tm);
 if(!side||!event)continue;
 let age=tm-event.t,last=S.act==='special'&&S.age<.9&&S.k===15&&prevOf(P.events.filter(e=>e.kind==='action'),tm)?.count===4;
 if(age<.54||last)at(x,45,()=>{let pulse=last?smooth((S.age-.035*(i-4))/.1)*(1-smooth((S.age-.5)/.4)):1-smooth(age/.54);
 C.globalAlpha*=pulse;glow('#ffed77',10*FX);inkStar(-17,-18,6.5,WHITE);
 if(last){inkStar(10+Math.cos(tm*7+i)*8,15,4.8,WHITE)}
 else for(let j=0;j<5;j++)at(0,0,()=>dot(20+36*age,0,1.9,'#fff5b5'),j*1.257+age)
 })
 }
 if(P.four)focalV2(b);else if(S.mode!=='turf'||P.turfMusic){
 for(let i=0;i<2;i++)layer(i?'right':'left',()=>{C.translate(i?-94:94,-9);ribbon(i,b)});
 layer('icon',()=>{C.translate(0,-9);studioAction(b)});
 layer('words',()=>{C.translate(0,-16);liveWords()})
 }
 if(S.customDial){layer('dial',dial);layer('sub',sub);return}
 layer('dial',()=>{let e=prevOf(P.events.filter(v=>v.kind==='action'&&v.t>=S.t),tm),age=tm-(e?.t??-5);
 let native=prevOf(P.events.filter(q=>q.kind==='full'&&q.t>=S.t),tm);
 if(P.burst&&native?.v){
 let d=tm-native.t,ph=-1.47+4.68*d,hot='#fff5a3',kick=Math.exp(-4.3*d),k=(P.halo??1)*FX;
 C.save();C.globalAlpha*=clamp(.77*k);C.globalCompositeOperation='lighter';
 let g=C.createRadialGradient(0,0,39,0,0,77);
 g.addColorStop(0,'#fff89400');g.addColorStop(.62,colored(hot,.16+.5*kick));g.addColorStop(1,'#fff89400');dot(0,0,77,g);
 glow(hot,8*k);arc(0,0,61.5,ph,ph+1.18,WHITE,2);arc(0,0,61.5,ph+3.14,ph+4.32,col,2.4);
 inkStar(62*Math.cos(ph),62*Math.sin(ph),P.spark*(5.4+8*kick),WHITE);
 if(d<.54){C.globalAlpha*=1-smooth(d/.54);
 for(let j=0;j<9;j++){let h=j*.698+ph*.25;
 at(0,0,()=>{let r=53+Math.sin(clamp(d/.46)*1.57)*(16+(j%3)*5);
 inkStar(r,0,6.3*P.spark,WHITE)},h)}
 arc(0,0,57+21*smooth(d/.49),0,tau,hot,2.2);
 }
 C.restore()}
 if(media.dial){dot(0,0,37,'#1e1927');overlay('dial',0,0,56,54)}
 if(P.burst&&e?.count&&age<.48){C.save();C.globalAlpha*=1-smooth(age/.48);glow(col,7*FX);arc(0,0,62+age*13,-1.5,-1.5+4.55*smooth(age/.24),WHITE,2);C.restore()}
 });
 layer('sub',()=>{if(media.sub){dot(0,0,21,'#f2f838');overlay('sub',0,0,32,32)}})
}