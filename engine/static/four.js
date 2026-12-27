function detailControls(){
 const rowBox=document.createElement('div');rowBox.style='display:flex;align-items:center;gap:8px;padding:5px;border-radius:12px;background:linear-gradient(105deg,#302c47,#191721);margin:10px 0';
 let cv=document.createElement('canvas');cv.width=320;cv.height=188;cv.id='glyphZoom';cv.style='width:145px;height:85px';
 let label=document.createElement('span');label.id='glyphLabel';label.style='white-space:pre-line;line-height:1.8;color:#e7edbc;font-size:12px';rowBox.append(cv,label);add(rowBox);
}
function detailPanel(){
 const cv=$('glyphZoom');if(!cv||!P.four)return;const e=prevOf(P.events.filter(q=>q.kind==='action'&&q.t>=S.t),tm);
 const prior=C;C=cv.getContext('2d');C.setTransform(1,0,0,1,0,0);C.clearRect(0,0,320,188);C.save();C.lineCap=C.lineJoin='round';C.translate(160,94);C.scale(3.3,3.3);
 if(S.mode!=='turf'||P.turfMusic)glyphV2(aerate(tm));
 C.restore();C=prior;
 $('glyphLabel').textContent=(P.orbit?modes[S.mode]:modeName[S.mode])+'\n'+((S.mode==='turf'&&!P.turfMusic)?'保留原生点数':(actions[e?.v||'swim']||'')+(e?.count?' ×'+e.count:''))+'\n仅面板放大';
}
// Hand-authored outlines matched against the player bar and the real shots.
// A clip owns its equipment. Counters are sourced only from explicit result events.
const inkKits={splat:'斯普拉射击枪',tentatek:'斯普拉射击枪 · 联名',splash:'窄域标记枪',neo:'窄域标记枪 · 新型',local:'本段替换图'};
const modeName={zone:'区域 · 双墨池',tower:'推塔 · 滑轨',fish:'鱼虎 · 鳍浪',clam:'蛤蜊 · 贝阵',turf:'涂地 · 留空'};
function gleam(x,y,r,c){C.save();glow(c,7*FX);inkStar(x,y,r,c);C.restore()}
function inkLine(d,p,w=1.8,fill=null){path(d,fill,p,w)}
function shooterV2(kind,age,fire){
 const marker=kind==='neo'||kind==='splash',hot=S.color[0],light=WHITE;
 let u=age%(.1-(marker?.016:0)),impact=fire?Math.pow(1-u/(marker?.084:.1),3):Math.exp(-age*11);
 let f=marker?'#ffe872':kind==='tentatek'?'#ff6094':'#ffe13b';
 at(-2-2.2*impact,0,()=>{
 if(marker){
 // Narrow marker has a front nozzle, pressure line, compact reservoir and pressure gauge.
 inkLine('M-24 -4L-17 -6L-11 -6L-7 -11Q-2 -14 7 -11L13 -8 17 -8 17 -4 21 -3 21 2 17 3 17 7 11 7 9 3 0 5 -7 4 -9 13 -15 12 -15 4 -24 2Z',light,2.1,'#171326');
 inkLine('M-21 -3H2Q7 -3 7 0Q7 3 2 3H-18Z',light,1.5,'#fbfff1');
 inkLine('M-16 -5Q-10 -14 3 -10L7 -8',f,2.4);
 dot(8,-6,4.1,f,WHITE,1.2);line(8,-6,10,-8,BLACK,1.3);
 line(14,-7,14,7,f,3);line(20,-1,27,-1,WHITE,2);
 line(-16,-4,-16,3,BLACK,2);line(-12,5,-13,10,hot,1.8);
 if(kind==='neo'){line(2,0,7,0,'#8c41f9',2.8);line(-9,-9,-6,-10,'#ff6098',2.5)}
 }else{
 // Splat tank, distinctive loop of hose and flared conical muzzle.
 inkLine('M-24 -6L-19 -8Q-15 -13 -8 -13H6Q14 -13 14 -5V-2H18L24 -6V5L18 2H13Q11 7 5 7H-3L-6 15 -15 13 -12 4H-16L-20 -1 -24 -2Z',WHITE,2.2,'#1e1a38');
 inkLine('M-18 -5Q-18 -11 -10 -11H6Q13 -11 13 -5Q13 0 9 0H-13Q-18 0 -18 -5Z',light,1.1,'#fffdf3');
 inkLine('M-18 -12Q-17 -1 -13 -1C-7 -1 -11 -11 -4 -11C4 -11 0 -1 7 -1H14',f,2.9);
 inkLine('M-12 3L-4 4 -8 12 -13 11Z','#7564ff',1.8,'#5843ea');
 inkLine('M0 2H12Q11 6 3 6M16 -3V3M19 -1L23 -4V4L19 1',f,2.3);
 if(kind==='tentatek'){line(-3,-7,4,-5,'#f12d90',2.8);line(-4,-5,2,-8,'#f12d90',2.5)}
 }
 if(impact>.24){C.save();C.globalAlpha*=impact;gleam(29,-2,5,hot);C.restore()}
 },-.21-impact*.085,.98)
}
function squidV2(age,kind,dir){
 let roll=kind==='roll',wall=kind==='wall',submerge=kind==='dive';
 let u=clamp(age/(wall?.49:roll?.47:.39)),r=smooth((u-.04)/.92);
 let x=roll?lerp(-15,13,r)*dir:wall?lerp(-14,12,r):Math.sin(tm*6)*2.2;
 let y=roll?8-19*Math.sin(Math.PI*u):wall?10-21*Math.sin(u*2.47):submerge?lerp(-8,9,r):kind==='rise'?9-14*r:4+1.3*Math.sin(tm*8);
 let theta=roll?dir*(tau*r-1.12+2.32*r):wall?-.1+r*1.57:submerge?Math.PI-.48:kind==='rise'?.6:1.26;
 let col=S.color[0];
 if(wall){inkLine('M-22 15V-13H-14',WHITE,2.7);for(let i=0;i<4;i++)line(-27,-9+i*7,-22,-13+i*7,col,2.3)}
 // Wake follows the actual airborne trajectory. Fins lag the mantle.
 if(roll||wall)for(let j=2;j>=0;j--){
 let tr=new Path2D();
 for(let a=0;a<20;a++){let q=clamp(u-(.12+.05*j)*a/19),tx=(roll?lerp(-15,13,smooth((q-.04)/.92))*dir:lerp(-14,12,smooth((q-.04)/.92))),ty=roll?8-19*Math.sin(Math.PI*q):10-21*Math.sin(q*2.47);
 if(a)tr.lineTo(tx-(j*2+3)*dir,ty+3*j);else tr.moveTo(tx,ty)}
 draw(tr,null,j===0?WHITE:col,2.6-j*.52)
 }
 if(roll){C.save();C.globalAlpha*=Math.max(0,Math.sin(Math.PI*u));glow('#ffee80',9);arc(x,y,14,theta-2,theta+1.4,'#fff7ae',2.2);inkStar(x+Math.sin(theta)*13,y-11,6,WHITE);C.restore()}
 at(x,y,()=>{
 C.scale(.91+.13*Math.cos(u*tau),1.02+.1*Math.sin(u*tau));
 for(let j of [-1,1]){
 let t=5*Math.sin(tm*14+j*.6);
 inkLine('M'+5*j+' 4Q'+(11*j+t*.4)+' 10 '+(7*j+t)+' 14',WHITE,3.2);
 line(2*j,4,2*j,10,WHITE,2.5)}
 inkLine('M0 -15C-4 -13 -13 -4 -14 1L-8 1Q-8 8 0 8Q8 8 8 1L14 1C13 -4 4 -13 0 -15Z',WHITE,2.1,col);
 inkLine('M-8 0Q-7 -4 -3 -4L3 -4Q8 -4 8 1Q8 6 3 6L-3 6Q-8 6 -8 0Z',BLACK,.7,BLACK);
 for(let j of [-1,1]){dot(j*3.6,1,2.8,WHITE);dot(j*3.6+.7,1.3,1.5,BLACK)}
 },theta,roll?.85:1);
 for(let j=-26;j<26;j++){let h=a=>14+Math.sin(a*.29-tm*9)*1.7+Math.cos(a*.54-tm*6)*.8;line(j,h(j),j+1,h(j+1),col,2)}
 if(roll||submerge)for(let j=0;j<6;j++){let e=(j+1)*1.4;dot(17*Math.cos(e)+x*.25,14-11*Math.abs(Math.sin(e))*Math.sin(u*Math.PI),1.4,col)}
}
function cannonV2(age,shot,confirm){
 // One shoulder launcher with a bell, a large round end cap and a spiral of ink.
 const fired=shot>=0&&shot<.68, recoil=fired?Math.exp(-shot*11):0, col=S.color[0];
 let phi=fired?shot*18:tm*4.1;
 at(-3-3*recoil,1,()=>{
 inkLine('M-22 -7L-13 -8 -8 -5 8 -5 11 -10 23 -10 27 -8 27 8 22 10 11 10 8 5 -1 5 -3 10 -8 10 -7 5 -13 8 -23 7Z',WHITE,1.9,'#343048');
 inkLine('M-14 -6V6M-10 -5V5M-7 -2H9M-7 2H9',WHITE,1.8);inkLine('M10 -5L13 -9H22V9H13L10 5Z','#b4f453',1,'#82cb23');
 line(19,-9,19,9,'#caff76',2.3);line(23,-9,23,9,WHITE,1.5);line(26,-6,26,6,col,2.7);
 dot(-20,0,8.2,'#e4ff65',WHITE,1.6);
 for(let j=0;j<3;j++)dot(-20+3.2*Math.cos(j*tau/3+phi),3.2*Math.sin(j*tau/3+phi),1.3,BLACK);
 line(-7,-6,-5,-11,'#e2ff67',2.2);line(-5,-11,2,-11,WHITE,1.7);
 for(let h=0;h<3;h++){let u=phi*.32+h*tau/3;inkLine('M-7 1Q-4 '+(13*Math.cos(u))+' 11 '+(6*Math.sin(u)),col,1.9)}
 
 if(fired){C.save();C.globalAlpha*=1-smooth((shot-.22)/.39);
 for(let j=0;j<3;j++){
 let u=phi+j*tau/3;let bx=16+8*Math.cos(u);
 let by=11*Math.sin(u);
 inkLine('M13 0 Q'+(bx-9)+' '+(by*1.6)+' '+bx+' '+by+'Q'+(bx+5)+' '+by+' 29 0',j===1?WHITE:col,2.6)
 }gleam(27,-1,6+10*recoil,'#ddff68');C.restore()}
 },-.27-recoil*.16,.99);
 if(confirm)gleam(21,-10,7*Math.exp(-age*6),WHITE)
}
// Event animation is a pure function of the marked times. Scrubbing to a
// confirmation must produce the same result as playing through the swing.
const enamel = '#171829';
const lemon = '#ffeb6c';

function customMain(width, height) {
  return overlay('nativeMain-' + S.k, 0, 0, width, height);
}

function streakCount(count, age) {
  if (!count) return;
  const impulse = Math.exp(-age * 9);
  const fourth = count === 4;
  const colour = fourth ? lemon : WHITE;
  // Carry-in counts have age Infinity. They never play a new impact.
  const bounce = Number.isFinite(age) ? Math.cos(23 * age) * impulse : 0;
  at(25, 10 - 5 * impulse, () => {
    if (impulse > .05) {
      C.save();
      C.globalAlpha *= impulse;
      line(-12, 8, 11, 8, S.color[0], 3.1);
      star(13, -7, 5 * impulse, colour);
      C.restore();
    }
    text('×' + count, 0, 0, 17, colour, 26, 2.6, true);
  }, -.09 - .18 * impulse, 1 + .37 * bounce);
}

function inkTube(x, y, length, radius, angle, colour, rim = 1.4) {
  at(x, y, () => {
    const wall = grad(-radius, radius * 2, '#faf7ff', colour, '#20223b');
    box(-length/2, -radius, length, 2*radius, radius*.46, wall, WHITE, rim);
    line(-length*.39, -radius*.55, length*.28, -radius*.55, WHITE, 1.1);
    dot(length/2 - 1, 0, radius*.83, enamel, WHITE, 1.1);
    dot(length/2 - 1, 0, radius*.38, colour);
  }, angle);
}

// Five narrow ribbons spread from the leading edge after a vertical flick.
function wideFlick(age, hit) {
  const preload = smooth(age/.12);
  const stroke = smooth((age-.1)/.21);
  const rest = smooth((age-.31)/.34);
  const lift = preload - stroke;
  const strike = stroke - rest;
  const idle = Math.sin(tm*4.6);
  const colour = S.color[0];
  const x = -5 - 5*lift + 4*strike;
  const y = -6 - 5*lift + 10*strike + idle;
  const tilt = -.15 - .34*lift + .31*strike;
  if (age > .14 && age < .63) {
    const u = (age - .14)/.49;
    C.save();
    C.globalAlpha *= 1 - smooth((u-.54)/.46);
    for (let j=-2; j<=2; j++) {
      const x0 = x + j*6;
      const end = -8 + 27*u + 3*Math.abs(j)*u;
      const middle = end - 11*(1-u);
      const ribbon = new Path2D();
      ribbon.moveTo(x0, -11 + 19*u*u);
      ribbon.quadraticCurveTo(x0+j*2.5, middle, x0+j*3*u, end);
      draw(ribbon, null, j%2 ? WHITE : colour, 3-.5*Math.abs(j));
      dot(x0+j*3*u, end, 1.8, WHITE);
    }
    C.restore();
  }
  at(x, y, () => {
    if (!customMain(39, 28)) {
      inkLine('M-18 0 H-22 V8 H-5 L-9 17', WHITE, 4.6);
      inkLine('M-18 0 H-22 V8 H-5 L-9 17', enamel, 1.9);
      line(-9, 16, -11, 21, enamel, 5.5);
      line(-9, 16, -11, 21, WHITE, 3);
      inkTube(0,0,38,5.5,0,colour);
      line(-9, 5.4, 8, 5.4, '#78e8ff', 2.2);
    }
  }, tilt);
  if (hit > .02) gleam(14, y-1, 8*hit, lemon);
}

// A compact head makes a much shorter stroke before accelerating along
// the floor. Phase-locked stripes let the viewer see the rotation.
function carbonPush(age, hit) {
  const down = smooth(age/.12);
  const push = smooth((age-.09)/.28);
  const settle = smooth((age-.35)/.42);
  const travel = push - settle;
  const ink = S.color[0];
  const drumX = -4 + 11*travel + 1.5*Math.sin(tm*5);
  const drumY = -2 + 7*(down-settle) + 1.2*Math.cos(tm*5);
  const tilt = -.24 + .31*travel - .4*(down-push);
  const rotation = tm*3.5 + 11*push;
  const roll = clamp((down-settle)*.85 + hit*.5);
  C.save();
  C.globalAlpha *= roll;
  for (let i=0; i<3; i++) {
    line(-30 + i*5, 9 + i*3, drumX + 4 - i*6, 9 + i*3, i===1 ? WHITE:ink, 2.8);
    dot(drumX + 11 + 4*i, 3 - i*4 + 3*Math.cos(rotation+i), 2-i*.3, i===1?WHITE:ink);
  }
  C.restore();
  at(drumX, drumY, () => {
    if (customMain(35, 26)) return;
    inkLine('M11 0 L16 1 L14 8 H-5 L-17 -9', WHITE, 4.2);
    inkLine('M11 0 L16 1 L14 8 H-5 L-17 -9', enamel, 1.8);
    inkTube(0, 0, 27, 6.8, 0, ink);
    for (let j=0; j<3; j++) {
      const offset = 3.8*Math.sin(rotation+j*.66);
      line(-9+j*5,offset-2,-6+j*5,offset+1,lemon,2);
    }
    dot(12+2.2*Math.cos(rotation),2.2*Math.sin(rotation),1.35,WHITE);
  }, tilt);
  if (hit>.02) gleam(drumX+9,drumY-5,8*hit,lemon);
}

function drumVortex(age, hit) {
  const colour = S.color[0];
  const tip = smooth(age/.13)-smooth((age-.14)/.34);
  const u = clamp((age-.05)/.55);
  const phase = tm*5 + u*10;
  at(-9-3*tip, 2-4*tip+1.5*Math.sin(tm*5), () => {
    if (customMain(31, 30)) return;
    inkLine('M-13 -8 L-10 10 Q0 15 10 10 L13 -8 Z', WHITE, 2, enamel);
    inkLine('M-10 -6 Q-9 -17 2 -15 H11 V-9', WHITE, 2);
    box(-14,-9,28,6,2,colour,WHITE,1.5);
    dot(0,4,7.3,'#121020',WHITE,1.4);
    for (let j=0;j<3;j++) {
      const a=phase+j*tau/3;
      arc(0,4,4.6,a,a+1.28,j===0?lemon:colour,2.3);
    }
    dot(0,4,1.4,WHITE);
  }, .13 + .62*tip);
  if (age>=.05 && age<.74) {
    const x = -2 + 26*u, y = -7 - 10*Math.sin(Math.PI*u)+12*u*u;
    C.save();
    C.globalAlpha *= 1-smooth((age-.56)/.18);
    for (let j=1;j<=5;j++) {
      const p=clamp(u-.047*j);
      dot(-2+26*p,-7-10*Math.sin(Math.PI*p)+12*p*p,3.8-.52*j,j===2?WHITE:colour);
    }
    dot(x,y,6.2,colour,WHITE,1.6);
    arc(x,y,3.6,phase,phase+3.5,WHITE,1.65);
    arc(x,y,8,phase+3,phase+5.8,colour,1.5);
    C.restore();
  }
  if(hit>.02){
    const r=7+8*(1-hit);
    C.save();C.globalAlpha*=Math.sqrt(hit);
    arc(14,-4,r,phase,phase+4.8,WHITE,2.5);
    arc(14,-4,r*.65,phase+1,phase+4,colour,3);
    C.restore();
  }
}

function rangeBlast(age, hit) {
  const recoil = Math.exp(-age*14);
  const u = clamp(age/.31);
  const colour = S.color[0];
  at(-7-5*recoil, 1+Math.sin(4.6*tm), () => {
    if (customMain(37,26)) return;
    inkLine('M-17 -5 H-5 L0 -8 H14 L16 -4 V5 L-3 6 L-6 13 H-14 L-11 5 H-17Z', WHITE, 2, enamel);
    inkTube(6,-1,21,6.3,0,colour);
    line(-9,-5,-9,4,lemon,2.5);
    line(-14,1,-3,1,WHITE,1.7);
    dot(15,-1,5.7,enamel,WHITE,1.4);
    dot(15,-1,2.8+.5*Math.cos(8*tm),colour);
  }, -.19-.26*recoil);
  if (u>0 && u<1) {
    line(6+5*u,-2-u,9+17*u,-3-6*u,colour,3.2);
    dot(9+17*u,-3-6*u,3.4,WHITE,colour,1);
  }
  const blast = Math.max(hit,age>.31?Math.exp(-10*(age-.31)):0);
  if (blast>.035) {
    C.save();
    C.globalAlpha*=Math.sqrt(blast);
    for(let i=0;i<7;i++){
      const a=i*tau/7+.19;
      const reach=8+8*(1-blast)+(i%2)*2;
      line(20+Math.cos(a)*reach*.55,-6+Math.sin(a)*reach*.55,
           20+Math.cos(a)*reach,-6+Math.sin(a)*reach,i%2?WHITE:colour,2.8);
    }
    gleam(20,-6,10*blast,lemon);
    C.restore();
  }
}

function splatBomb(age, hit) {
  const u=clamp(age/.58);
  const x=-17+29*u-17*hit, y=3-14*Math.sin(Math.PI*u)+2*u;
  const ink=S.color[0];
  const fuse=Number.isFinite(age) ? .5+.5*Math.sin(7*age+8*age*age) : 0;
  at(x,y,()=>{
    inkLine('M0 -14 L14 10 H-14Z',WHITE,2.2,enamel);
    inkLine('M0 -8 L8 7 H-8Z',ink,2.3,ink);
    dot(0,1,2.4,WHITE);
    for(let i=0;i<3;i++){
      const a=(-.25+i/3)*tau;
      dot(Math.cos(a)*14,Math.sin(a)*14,2.6,lemon,BLACK,.8);
    }
  }, u*tau + .09*Math.sin(7*tm), .78 + .065*fuse);
  if(hit>.01){
    C.save();C.globalAlpha*=Math.sqrt(hit);
    for(let j=0;j<6;j++)at(x,y,()=>dot(7+13*(1-hit),0,3.8*hit+1.4,j%2?WHITE:ink),j*tau/6,1);
    gleam(x,y,11*hit,lemon);
    C.restore();
  }
}

const kineticMain = {wide:wideFlick, carbon:carbonPush, machine:drumVortex, range:rangeBlast};

function animateAction(event, previousHit) {
  const action = event?.v ?? S.mainAction;
  const bomb = !!event && (action==='throw'||action==='sub') && S.sub==='Bomb_Splash';
  const weapon = action==='fire' ? S.mainAction : action;
  if (!Object.hasOwn(kineticMain, weapon) && !bomb) return false;
  // Separate launch momentum from result feedback. A double confirmation
  // advances the count twice while the same stroke keeps moving.
  const kind = bomb ? 'throw' : weapon;
  const launch = prevOf(P.events.filter(e=>e.kind==='action' && e.t>=S.t &&
      !e.count && (e.v===kind || (e.v==='fire' && S.mainAction===kind))),tm);
  const result = previousHit && previousHit.t>=S.t ? previousHit : null;
  const elapsed = result ? Math.max(0, tm-result.t) : Infinity;
  const hit = event?.count ? Math.exp(-elapsed*7) : 0;
  let age = launch ? Math.max(0, tm-launch.t) : Infinity;
  // Older projects often contain only the capture of a splat. Animate
  // the release tail there without fabricating an earlier attack time.
  if (hit && !bomb && age > .85) {
    const recovery = {wide:.24, carbon:.17, machine:.36, range:.32};
    age = recovery[weapon] + elapsed;
  }
  C.save();
  C.shadowColor='#110b23';
  C.shadowBlur=Math.hypot(C.getTransform().a,C.getTransform().b)*3.2;
  C.shadowOffsetY=1;
  if (bomb) splatBomb(age,hit);
  else kineticMain[weapon](age,hit);
  C.restore();
  streakCount(result?.count ?? S.carry ?? 0,elapsed);
  return true;
}

function glyphV2(b){
 let e=prevOf(P.events.filter(x=>x.t>=S.t&&x.kind==='action'),tm);
 let id=e?.v||'swim',age=tm-(e?.t||0),n=e?.count||0,dir=e?.turn||S.turn||1;
 let hit=n>0,flash=hit?Math.exp(-age*7):0,col=n===4?'#fff382':S.color[0];
 let rocket=(id==='launch'||id==='special'||id==='raiseRPG') && S.special==='SpUltraShot';
 const frame={tower:'M-36 -22L27 -22 36 -12 36 17 29 22 -31 22 -36 16Z',zone:'M-34 -17Q-34 -23 -28 -23H28Q34 -23 34 -17V17Q34 23 28 23H-28Q-34 23 -34 17Z',fish:'M-37 1L-25 -20 18 -22 34 -10 37 1 28 19 -23 21Z',clam:'M-33 -4Q-33 -25 0 -24Q33 -25 33 -4Q33 24 0 23Q-33 24 -33 -4Z'}[S.mode]||'M-32 -21H32V21H-32Z';
 at(0,0,()=>{
 if(P.glass){airy(0,0,52,26,'#111725',.65);C.shadowColor='#090d18';C.shadowBlur=4;C.shadowOffsetY=1}else{glow(col,FX*(4+flash*9));path(frame,grad(-23,46,'#322c4c','#161324','#282037'),col,2.3);glow(BLACK,0)}
 C.save();C.translate(-(window.orbitKick||0),0);
 if(!overlay('icon',0,0,59,39)&&!overlay('event-'+(S.clipKey||S.k)+'-'+id,0,0,56,39)){
 if(rocket){
 let cast=prevOf(P.events.filter(x=>x.t>=S.t&&x.v==='launch'),tm);
 cannonV2(age,tm-(cast?.t??-5),hit)
 }else if(['special','launch','raiseRPG'].includes(id)){
   // Keep unverified special attacks neutral. No invented launcher.
   const key='special-'+S.special;
   if(!overlay(key,0,0,44,31) && hit)gleam(-2,-2,12*flash,WHITE);
 }else if(['dive','rise','swim','roll','wall','vault','idle'].includes(id))squidV2(age,id==='vault'?'wall':id,dir);
 else if(['shot','fire','kit'].includes(id)){
 if(!overlay('gun'+(S.clipKey||S.k),0,0,54,35))shooterV2(S.gun||'splat',age,id==='fire')
 }else if(['wipe','quad'].includes(id)){text(id==='quad'?'×4':'WIPE',0,0,22,WHITE,55,1,true)}
 else {let key={blaster:'Blaster_Long_00',saber:'Saber_Normal_00',snipe:'Charger_LongScope_00',roller:'Roller_Normal_00',sub:S.sub}[id]||S.actKit;
 at(0,0,()=>{C.translate(-50,-40);path(form(key),null,WHITE,4)},-.15+.1*Math.cos(14*age),.51)}
 }
 C.restore();
 if(P.glass){let g=prevOf(P.events.filter(v=>v.kind==="action"&&v.t>=S.t&&v.count>0),tm);if(g && g.count>1 && tm-g.t<2.25)streakCount(g.count,tm-g.t)}else if(P.orbit&&!hit){
 let prior=prevOf(P.events.filter(v=>v.kind==='action'&&v.t>=S.t&&v.count>1),tm);
 if(prior&&tm-prior.t<2.25){at(26,12,()=>{box(-12,-10,26,20,7,'#27213b',S.color[0],1.55);text('×'+prior.count,0,0,14,WHITE,21,0,true)},-.13,.93)}
 }
 if(!P.glass&&hit&&n>1){
 let lift=1+.24*flash;
 at(26,12,()=>{const accent=n===4?'#ffef44':'#f8fffa';box(-12,-10,26,20,7,accent,'#1b122e',2);text('×'+n,0,0,15,'#1d172c',21,0,true)},-.13,lift)
 }
 },0,1+.11*flash+.015*b[32]);
 if(!P.glass&&hit&&n===1){gleam(24,12,5+5*flash,'#fff890');line(18,13,24,18,WHITE,1.9);line(24,18,32,8,WHITE,1.9)}
 if(!P.glass&&flash>.055){C.save();C.globalAlpha*=flash;for(let j=0;j<8;j++)at(0,0,()=>dot(32+28*age,0,2.5,col),j*tau/8+age);C.restore()}
}

// Four different ways of reading the same audio frame. None are simulated score values.
function spectra(i,b){
 let u=i?1:-1,col=S.color[i],bass=b[32],voice=b[33],hat=b[34],reach=P.reach||1;
 let last=prevOf(P.events.filter(x=>x.kind==='action'&&x.t>=S.t),tm),hit=last?.count?Math.exp((last.t-tm)*5.4):0;
 let t0=tm+P.shift,j=(P.strikes||[]).findLast(v=>v<=t0),beat=j===undefined?1:clamp((t0-j)/.52);
 function a(v){let t=clamp(v)*27+(i?4:0);let q=Math.floor(t);return lerp(b[q],b[Math.min(31,q+1)],t-q)}
 function orient(x=32){C.scale(u*reach,1);C.translate(x,0)}
 if(S.mode==='tower'){
  ribbon(i,b);
  // The native ribbon has already reflected the canvas. Gates pulse as the front reaches them.
  let d=284*reach;
  for(let k=1;k<=3;k++){
   let x=d*(.25*k),p=clamp(1-Math.abs(beat-.23*k)*9),h=6+3*p;
   at(x,0,()=>{box(-h,-h,2*h,2*h,2,'#21172c',col,2);for(let y of [-1,1])for(let x of [-1,1])box(x*2.6-1.6,y*2.6-1.6,3.2,3.2,.3,p>.45?WHITE:col);if(p>.2)gleam(0,-h,6*p,WHITE)},0,.91)
  }
  if(beat<1)gleam(d*.96*beat,0,8*(1-beat)+3,WHITE);
  return
 }
 if(S.mode==='fish'){
  orient(31);let width=263;
  // Long tapered fins with arched spines and a split, flexing tail.
  let spine=x=>3.4*Math.sin(8*x-tm*5+i)+1.7*Math.cos(tm*12-x*17)*hat;
  let fin=x=>Math.sin(Math.PI*x)**.72*(6.8+7.8*a(x)**2+6*bass+3*hit);
  let top=x=>spine(x)-fin(x)-1.7,bot=x=>spine(x)+fin(x)*.68+1.5;
  let q=new Path2D();q.moveTo(0,0);for(let n=0;n<=74;n++){let x=n/74;q.lineTo(x*width,top(x))}
  for(let n=74;n>=0;n--){let x=n/74;q.lineTo(x*width,bot(x))}q.closePath();
  glow(col,5*FX);draw(q,grad(-15,32,'#fff9b4',col,colored(col,.51)),'#ffffffda',1.3);glow(BLACK,0);
  C.save();C.clip(q);
  for(let k=0;k<27;k++){
   let x=(k/27+tm*.35)%1;let v=x*width;
   inkLine('M'+(v-6)+' '+top(x)+'q16 12 0 27',k%3?'#fff5cfb3':'#2811438c',1.6)
  }C.restore();
  let tail=spine(1),flip=Math.sin(tm*7)*.16;
  at(width-5,tail,()=>{
   inkLine('M-7 0Q1 -7 14 -14L9 -3 18 0 9 3 14 15Q1 9 -7 0Z',WHITE,1.5,col);
   inkLine('M-3 0L9 -8M-3 0L9 8','#fffaaf',1.5)
  },flip,.89+.23*bass);
  let sp=new Path2D();for(let k=0;k<65;k++){let x=k/64;sp.lineTo(width*x,spine(x)+5*Math.sin(11*x-tm*5)*Math.sin(Math.PI*x))}draw(sp,null,'#fff6ab',2);
  at(19,0,()=>{dot(0,0,7,'#ffc746','#fffedc',1.5);dot(-1,0,4,BLACK);dot(-2,-1,1.5,WHITE)});
  if(beat<1)gleam(beat*width,spine(beat)-5,7*(1-beat)+1,WHITE)
 }else if(S.mode==='clam'){
  orient(35);C.scale(.82,1);
  // Separate hinged shells. Keep the player's clam inventory and team counters outside this module.
  for(let k=0;k<8;k++){
   let x=k/7,f=a(x),size=.63+.32*f+.11*bass+.10*hit;
   let y=Math.sin(3.5*x+tm*4)*2-4*Math.sin(Math.PI*x);
   let peak=Math.exp(-90*(beat-x)**2)*(beat<1?1:0);
   at(15+25*k,y,()=>{
    let h=9+10*f+4*peak;
    glow(col,FX*(3+5*peak));
    inkLine('M-3 11Q-19 -2 -11 '+(-h+4)+'Q-8 '+(-h-1)+' 0 '+(-h)+'Q9 '+(-h-1)+' 12 '+(-h+4)+'Q18 -1 3 11Z','#fffced',1.55,grad(-h,h+11,col,'#31184c'));glow(BLACK,0);
    for(let q=-1;q<=1;q++)line(q,7,q*7,-h+5,'#ffffd4',1.4);
    dot(0,10,3.1,col,WHITE,1);
    if(peak>.08)gleam(0,-h-1,7*peak,'#fff6ab')
   },-.34+x*.62,size)
  }
  at(218,0,()=>{
   let r=11+3*bass;glow(col,4);dot(0,0,r,'#201524',col,2);glow(BLACK,0);
   for(let n=0;n<7;n++){let angle=tm*2+n*tau/7;arc(0,0,r+4,angle,angle+.69,n%2?WHITE:col,1.4+a(n/7)*2)}
   gleam(0,0,6+hat*6,WHITE)
  })
 }else{
  orient(33);
  // Zone: two separate reservoirs; advancing crests are driven by the vocal and bass bands.
  for(let j=0;j<2;j++){
   let x0=4+96*j,w=93,h=32,ph=tm*6+2*i+j;
   let q=new Path2D('M0 -9Q0 -16 8 -16H85L93 -9V10Q93 16 86 16H8L0 10Z');
   at(x0,0,()=>{
    C.save();C.clip(q);C.fillStyle=colored(col,.38);C.fillRect(0,-16,w,h);
    for(let n=2;n>=0;n--){
     let f=new Path2D();f.moveTo(0,18);
     for(let x=0;x<=w+1;x++){
      let v=x/w,amp=a(.48*j+v*.5);
      let y=10-16*amp-5*bass-2*hit-2*n+Math.sin(v*8+ph+n)*2.8+Math.sin(v*14-ph)*hat*2.3;
      f.lineTo(x,y)
     }f.lineTo(w,19);f.closePath();
     draw(f,n===0?grad(-11,28,col,colored(col,.85)):colored(WHITE,.24),n===0?WHITE:col,1.4)
    }
    for(let n=0;n<32;n++)dot(5+n%16*5.6,8+Math.floor(n/16)*4,.94,'#fffc');
    C.restore();draw(q,null,'#20173099',2.8);draw(q,null,WHITE,1.2);
    for(let x of [3,89]){line(x,-10,x,-5,WHITE,1.8);line(x,5,x,10,WHITE,1.8)}
    if(beat<1&&Math.floor(beat*2)===j)gleam((beat*2-j)*w,0,8,WHITE)
   },j?.036:-.036)
  }
 }
}
function focalV2(b){
 if(S.mode==='turf'&&!P.turfMusic)return;
 let y=({zone:111,tower:106,fish:104,clam:110,turf:109})[S.mode];
 for(let i=0;i<2;i++)layer(i?'right':'left',()=>{C.translate(i?-94:94,y-115);spectra(i,b)});
 layer('icon',()=>{C.translate(0,y-116);let scale=S.actionScale||1;C.scale(scale,scale);glyphV2(b)});
 layer('words',()=>{C.translate(0,y+46-169);voicedWords()})
}
function openFour(config){
 return openSession(config,true)
}
Object.assign(actions,{swim:'潜游',wall:'反墙跳',fire:'主武器跟枪',raiseRPG:'架起 RPG',launch:'RPG 发射'});
Object.assign(actions,{special:'RPG 命中'});
function segmentTools(sc){
 title((P.orbit?({fish:'鱼虎 · 推进',clam:'蛤蜊 · 持有',tower:'推塔 · 轨道',zone:'区域 · 控制',turf:'涂地'})[sc.mode]:modeName[sc.mode])+' / 动作适配');
 if(!sc.gun)sc.gun='splat';if(!sc.turn)sc.turn=1;if(!sc.actionScale)sc.actionScale=1;
 select('本段枪型',sc,'gun',inkKits);
 select('滚行去向',sc,'turn',{'-1':'向左侧回拉',1:'向右侧蹬出'},v=>sc.turn=+v);
 num('图标大小',sc,'actionScale',.72,1.35,.01);
 let tag=sc.clipKey||sc.k||('cut'+Math.round(sc.t*120));sc.clipKey=tag;
 let gun='gun'+tag;
 add(row(button('替换本段枪图',()=>file('image/*,video/*',f=>attach(gun,f))),button('恢复枪图',()=>{delete media[gun];delete P.custom[gun];refresh()})));
 if(P.custom[gun])info(P.custom[gun]+' · 仅本段');
}
let markCount=1;
function actTools(sc){
 title('为本段单独换动作图');
 let pick={v:which};select('动作',pick,'v',actions,v=>which=v);
 let k='event-'+(sc.clipKey||sc.k||('cut'+Math.round(sc.t*120)))+'-'+which;
 if(!sc.clipKey)sc.clipKey=sc.k||('cut'+Math.round(sc.t*120));
 add(row(button('选择图片 / GIF / 视频',()=>file('image/*,video/*',f=>attach(k,f))),button('恢复',()=>{delete media[k];delete P.custom[k];refresh()})));
 info((P.custom[k]||'内置动态绘制')+' · '+actions[which]);
 add(row('当前连杀数',cell('number',[1,4,1],markCount,v=>markCount=v)));
 info('只在确认击倒后填写。发射和命中分开打点。换素材首帧会切换造型、清掉旧计数；本段原生槽位仍随影像。');
}