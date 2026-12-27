(()=>{
const film=$('film'),player=$('song'),vis=$('display');
let page='对局',show='live',atFrame=0,slot=4,pickLayer='clock',dirty=false,rolling=false;
let undo=[],template,frameUrls,baseData;
const options={turf:'涂地',zone:'区域',clam:'蛤蜊',tower:'推塔',fish:'鱼虎'};
const verbs={dive:'潜墨',rise:'出墨',wall:'蹬墙',swim:'游动',roll:'滚行',fire:'开火',throw:'投掷',marker:'标记器',raiseRPG:'抬炮',launch:'出膛',shot:'小枪击倒',special:'大招击倒',roller:'滚筒击倒',carbon:'碳刷击倒',wide:'宽滚筒击倒',machine:'回旋泼桶击倒',range:'远距爆破枪击倒',blaster:'爆破枪击倒',saber:'刮水刀击倒',sub:'副武器击倒',snipe:'狙击倒'};
const weapons = {shot:'小枪',special:'大招',sub:'副武器',roller:'滚筒',carbon:'碳刷',wide:'宽滚筒',machine:'回旋泼桶',range:'远距爆破枪',blaster:'爆破枪',saber:'刮水刀',snipe:'狙击'};
const animatedMains = ['wide','carbon','machine','range'];
const statuses={up:'在场',dead:'阵亡',ready:'就绪',active:'发动'};
const captions={L:'我方队列',R:'敌方队列',clock:'时间',left:'左声谱',right:'右声谱',icon:'动作',dial:'大招盘',words:'歌词'};
const kinds={relay:'赤金四叉',pressure:'墨压波',quad04:'四杀 04',relief:'浮雕掠光'};
const fmt=t=>Number(t).toFixed(3);
const currentScene=()=>curr(time);
const number=()=>P.scenes.indexOf(currentScene())+1;
const who=i=>(i<4?'我':'敌')+(i%4+1);
const stampAt=f=>P.ticks[f]/48000;
const onClip=e=>e.t>=currentScene().t-1e-7&&e.t<currentScene().end-1e-7;
function indexAt(seconds){
 let lo=0,hi=P.ticks.length-1,target=Math.round(seconds*48000);
 while(lo+1<hi){const mid=(lo+hi)>>1;if(P.ticks[mid]<=target)lo=mid;else hi=mid}
 return lo;
}
function node(tag,str,css){const n=document.createElement(tag);if(str!==undefined)n.textContent=str;if(css)n.className=css;return n}
function btn(s,fn,cls){const b=node('button',s,cls);b.onclick=fn;return b}
function hint(s){$('tip').textContent=s}
function item(parent,...children){const r=node('div',undefined,'row');for(let x of children)r.append(typeof x==='string'?node('span',x):x);parent.append(r);return r}
function row(...values){return item($('panel'),...values)}
function title(s){$('panel').append(node('h3',s))}
function info(s){$('panel').append(node('small',s))}
function input(type,value){const n=node('input');n.type=type;n.value=value;n.className='field';return n}
function select(values,current,fn){const n=node('select');for(const [v,name] of Object.entries(values))n.append(new Option(name,v));n.value=current;n.onchange=()=>fn(n.value);return n}
function menu(label,obj,key,values){row(label,select(values,obj[key],v=>edit(()=>obj[key]=v)))}
function numeric(lo,hi,value,step=1){const n=input('number',value);Object.assign(n,{min:lo,max:hi,step});
 n.onchange=()=>{n.value=clamp(Math.round((+n.value||0)/step)*step,lo,hi)};
 return n}
function range(label,obj,key,l,h,step){
 const n=input('range',obj[key]),o=node('b',String(obj[key]),'time');
 Object.assign(n,{min:l,max:h,step});n.value=obj[key];n.onpointerdown=()=>checkpoint();
 n.oninput=()=>{obj[key]=+n.value;o.textContent=n.value;dirty=true;draw()};row(label,n,o)
}
function stop(){playing=false;film.pause();player.pause();$('go').textContent='播放'}
function jump(f){
 stop();atFrame=Math.max(0,Math.min(P.ticks.length-2,f));time=stampAt(atFrame);
 if(film.src)film.currentTime=time;
 if(player.src)player.currentTime=time;
 draw();panel()
}
function seekSec(t){let i=indexAt(t);jump(stampAt(i)<t-1e-5?i+1:i)}
function switchMode(v){
 const old=time;stop();show=v;vis.hidden=v!=='live';
 for(const n of ['before','live','after'])$(n).classList.toggle('sel',v===n);
 const url=v==='after'?window.resultSource:'input/clean.mp4';
 film.src=url;film.currentTime=old;
 if(v==='after')hint('本次最近一次导出的 MP4。修改后需再次导出。');
 else if(v==='before')hint('底片保留原生界面。配乐与实机声沿用本片时间。');
 else hint('实时预览 HUD。全屏特效与逐字动画请看导出的 MP4。');
 draw()
}
function play(){
 if(playing){stop();panel();return}
 if(atFrame>=P.ticks.length-2)jump(0);
 const at=time;film.currentTime=at;
 if(player.src){player.currentTime=at;player.play().catch(()=>hint('音频未连接'))}
 playing=true;$('go').textContent='暂停';film.play().catch(e=>{stop();hint('视频无法播放 '+e.message)});
 requestAnimationFrame(loop)
}
function loop(){
 if(!playing)return;
 const prev=number();atFrame=indexAt(film.currentTime);time=stampAt(atFrame);
 if(player.src&&!player.paused&&Math.abs(film.currentTime-player.currentTime)>.09)player.currentTime=film.currentTime;
 draw();if(number()!==prev)panel();
 if(film.ended){stop();panel();return}
 requestAnimationFrame(loop)
}
function draw(){
 $('tc').textContent=fmt(time)+' s';$('frame').textContent='F '+atFrame;$('head').value=atFrame;
 for(const [i,button]of [...$('shots').children].entries())button.classList.toggle('sel',i===number()-1);
 $('spot').textContent='镜 '+String(number()).padStart(2,'0')+'　'+options[currentScene().mode]+'　'+fmt(currentScene().t)+' – '+fmt(currentScene().end)+' s';
 if(show!=='live')return;
 // Composite the same HUD raster used for export, including its crop.
 render(hud,time);
 const output=vis.getContext('2d');
 output.setTransform(1,0,0,1,0,0);
 output.clearRect(0,0,vis.width,vis.height);
 output.drawImage(hud, 0, 0, vis.width, hud.height * vis.width / hud.width);
 const l=P.layers.words,ctx=vis.getContext('2d'),track=prevOf(P.tracks,time),line=prevOf(P.lyrics,time);
 if(l.on){
  const word=track&&time<track.t+track.len?track.title+'    '+track.artist:line&&time<line.t+line.len?line.units.filter(u=>u[0]<=time-line.t+.000001).map(u=>u[1]).join(''):'';
  if(word){
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.textAlign='center';ctx.lineWidth=4;
   ctx.font='bold '+Math.round(28*l.z*P.scale)+'px Microsoft YaHei';ctx.fillStyle='#fff3a0';ctx.strokeStyle='#171423';
   const y=160+l.y-(currentScene().mode==='turf'?38:0);
   ctx.strokeText(word,640+l.x,y,624);ctx.fillText(word,640+l.x,y,624);ctx.restore()
  }
 }
}
function rail(){
 $('shots').replaceChildren();
 P.scenes.forEach((s,i)=>{
  const b=btn(String(i+1).padStart(2,'0')+' '+options[s.mode],()=>seekSec(s.t));
  b.append(node('small',fmt(s.t)));b.style.setProperty('--team',s.color[0]);$('shots').append(b)
 });
 $('head').max=P.ticks.length-2
}
function historyData(){return structuredClone(Object.fromEntries(['scenes','events','wipes','lyrics','layers','tracks','signature','scale','vol','strikes'].map(k=>[k,P[k]])))}
function checkpoint(){stop();undo.push(historyData());if(undo.length>45)undo.shift()}
function changed(){rebuildCoverCues();dirty=true;if(show!=='live')switchMode('live');rail();draw();panel();hint('已修改。用「保存工程」保留这次调整。')}
function edit(fn){checkpoint();fn();changed()}
function addPoint(kind,v,i=0,count=0){
 const s=currentScene();
 P.events=P.events.filter(e=>!(e.kind===kind&&e.t===time&&(e.i??0)===i));
 P.events.push({kind,t:time,v,i,k:s.k,count});
 P.events.sort((a,b)=>a.t-b.t);
}
function syncLyrics(){
 const hits = P.events.filter(e=>e.kind==='action' && e.count).map(e=>e.t);
 let from = 0;
 for (const line of P.lyrics) {
  while (from < hits.length && hits[from] < line.t) from++;
  let to = from;
  while (to < hits.length && hits[to] < line.t + line.len && to - from < 512) to++;
  line.responses = hits.slice(from, to);
 }
}
function point(...args){edit(()=>{addPoint(...args);syncLyrics()})}
function list(data,name,arr=P.events){
 const box=$('events');
 if(!data.length)return;
 box.append(node('h3','定位到本镜的记录'));
 for(const e of data){
  const row=item(box,btn(fmt(e.t)+'　'+name(e),()=>seekSec(e.t)),btn('×',()=>edit(()=>{
   arr.splice(arr.indexOf(e),1);
   if(arr===P.wipes)currentScene().sweeps=P.wipes.filter(onClip).map(w=>w.t);
   syncLyrics()
  })));
  if(Math.abs(e.t-time)<.0005)row.style.borderLeft='4px solid var(--acid)'
 }
}
function fourConfirmed(scene, events, at) {
 const prior=scene.carry ?? 0;
 const entries=events.filter(e=>e.k===scene.k && e.kind==='action' && e.count && e.t<=at).sort((a,b)=>a.t-b.t);
 return entries.length>=4-prior && entries.slice(0,4-prior).every((e,i)=>e.count===i+prior+1);
}
function panel(){
 const tabs=['对局','队列','动作','大招','音乐','团灭','图层','工程'];
 $('pages').replaceChildren(...tabs.map(k=>btn(k,()=>{stop();page=k;panel()},k===page?'sel':'')));
 $('panel').replaceChildren();$('events').replaceChildren();
 const s=currentScene(),local=P.events.filter(onClip),v=state(time);
 if(page==='对局'){
  title('这一局的布局');info('导入默认涂地。按实机选择模式，再核对原生比分与叠层的位置。');menu('模式',s,'mode',options);
  const cols=s.color.map((c,i)=>{const a=input('color',c);a.onchange=()=>edit(()=>s.color[i]=a.value);return a});
  row('我方',cols[0],'敌方',cols[1]);menu('时钟',s,'clockMode',{remain:'全片倒计时',up:'正计时',native:'不叠加时钟',ot:'加时'});
  if(s.mode!=='turf'){
   const a=numeric(0,100,v.score[0]),b=numeric(0,100,v.score[1]);
   row('剩余',a,b,btn('记分',()=>edit(()=>{addPoint('score',+a.value,0);addPoint('score',+b.value,1);s.scoreVisible=true})));
   row(btn('显示 / 隐藏比分',()=>edit(()=>s.scoreVisible=!s.scoreVisible)));
   if(['zone','clam'].includes(s.mode)){
    const l=numeric(0,100,v.pen[0]),r=numeric(0,100,v.pen[1]);row('罚时',l,r,btn('写入',()=>edit(()=>{addPoint('pen',+l.value,0);addPoint('pen',+r.value,1)})))
   }
  }else info('涂地保留原生点数，声谱与中央动作自动退场。');
  if(s.mode==='clam'){const a=numeric(0,99,v.held[0]),b=numeric(0,99,v.held[1]);row('持有',a,b,btn('记蛤蜊',()=>edit(()=>{addPoint('held',+a.value,0);addPoint('held',+b.value,1)})))}
  row(btn('当前帧切新局',()=>{
   if(time<=s.t||time>=s.end)return hint('当前位置已有切点。');
   edit(()=>{
    const q=structuredClone(s);q.t=time;q.out=atFrame;q.k=1+Math.max(...P.scenes.map(r=>r.k));q.sourceId=0;q.sweeps=[];delete q.coverIndex;delete q.mainAction;
    s.end=time;q.players.forEach(player=>player.status='up');q.charge=0;q.score=[100,100];q.pen=[0,0];q.held=[0,0];q.spending=false;q.isQuad=false;q.carry=0;
    P.scenes.splice(number(),0,q);
    for(const e of P.events)if(e.t>=time&&e.t<q.end)e.k=q.k;
    for(const r of [q,s])r.sweeps=P.wipes.filter(w=>w.t>=r.t&&w.t<r.end).map(w=>w.t)
   })
  }),btn('撤销',back));
  list(local.filter(e=>['score','pen','held'].includes(e.kind)),e=>(e.i?'敌':'我')+({score:'剩余',pen:'罚时',held:'持有'})[e.kind]+' '+e.v)
 }else if(page==='队列'){
  title('选槽位，再标状态');
  const grid=node('div',undefined,'grid');
  for(let i=0;i<8;i++)grid.append(btn(who(i),()=>{slot=i;panel()},i===slot?'sel':''));
  $('panel').append(grid);menu('入镜时',s.players[slot],'status',statuses);
  row(...Object.entries(statuses).map(([k,n])=>btn(n,()=>point('state',k,slot))));
  const x=numeric(0,1280,s.centers[slot]);row('槽位中心',x,btn('校准',()=>edit(()=>s.centers[slot]=+x.value)));
  row(btn('换这一格的图',()=>replaceImage('p'+slot)),btn('还原',()=>restoreImage('p'+slot)));
  info('武器原图来自本局，替换图影响全片同号槽。先看上方变暗，再看下方是不是自己的通知。');
  list(local.filter(e=>e.kind==='state'),e=>who(e.i)+' · '+statuses[e.v])
 }else if(page==='动作'){
  title('动作当帧 · 先标出手');
  const g=node('div',undefined,'grid');
  for(const id of ['dive','rise','wall','roll','fire','throw','marker','launch','swim','raiseRPG'])g.append(btn(verbs[id],()=>point('action',id)));
  $('panel').append(g);
  title('看到本人通知，再加击倒');
  const last = prevOf(local.filter(e => e.kind==='action' && (e.count || e.v==='launch' || Object.hasOwn(weapons,e.v))), time);
  let id = last?.v === 'launch' ? 'special' : last?.v ?? s.mainAction ?? 'shot';
  const source = select(weapons,id,value => { id=value; });
  const currentHit=local.find(e=>e.kind==='action'&&e.count&&Math.abs(e.t-time)<.000001);
  const total=numeric(1,99,currentHit?.count??Math.min(99,(prevOf(local.filter(e=>e.count&&e.t<time-.000001),time)?.count||s.carry||0)+1));
  const recordAttack = () => {
   if (currentHit) return hint('请先定位到出手帧。');
   edit(() => {
    const action = id==='special' ? 'launch' : id==='sub' ? 'throw' : id==='shot' ? 'fire' : id;
    if (animatedMains.includes(id)) s.mainAction=id;
    addPoint('action',action);
    syncLyrics();
   });
  };
  row(source, total, btn('写入',()=>edit(()=>{
    if (animatedMains.includes(id)) s.mainAction=id;
    addPoint('action',id,0,+total.value);
    syncLyrics();
  }),'accent'));
  row(btn('记录出手',recordAttack), '出手帧选武器，通知帧再写入');
  const carry=numeric(0,3,s.carry??0);
  row('入镜已有',carry,btn('确认起数',()=>edit(()=>{
   s.carry=Math.min(3,Math.max(0,Math.trunc(+carry.value)||0));
   const hits=local.filter(e=>e.kind==='action'&&e.count).sort((a,b)=>a.t-b.t);
   hits.forEach((e,i)=>{e.count=s.carry+i+1});
   if(s.isQuad&&!fourConfirmed(s,local,P.wipes.find(onClip)?.t)){
    P.wipes=P.wipes.filter(w=>!onClip(w));s.sweeps=[];s.isQuad=false;
   }
  })));
  row(btn('本镜主武器原图',()=>replaceImage('nativeMain-'+s.k)),btn('还原',()=>restoreImage('nativeMain-'+s.k)));
  info('只承接已核实的同一波本人击倒。确认后按顺序重排本镜累计，起数不补音效。');
  info('图标和动作仍在补全。只用有权使用的非商用图片或 GIF。');
  list(local.filter(e=>e.kind==='action'),e=>((!e.count && Object.hasOwn(weapons,e.v)) ? weapons[e.v]+' · 出手' : verbs[e.v]||e.v)+(e.count?'  ×'+e.count:''))
 }else if(page==='大招'){
  title('外圈跟本局，中心换唱片');
  menu('显示',s,'dialStyle',{native:'本局原盘',vinyl:'唱盘与唱臂',redraw:'独立能量盘'});
  const ci=discCues[coverAt(time)].face;
  row('第 '+(ci+1)+' 面',btn('换图 / GIF',()=>replaceImage('cover'+ci)),btn('还原',()=>restoreImage('cover'+ci)));
  const picker=select(Object.fromEntries(P.vinyl.covers.map((_,i)=>[i,'封面 '+(i+1)])),ci,()=>{});
  row(picker,btn('从本镜换面',()=>edit(()=>s.coverIndex=Number(picker.value))));
  row(btn('沿用上一镜',()=>edit(()=>{delete s.coverIndex})),btn('回看换面',()=>{
   const cue=discCues[coverAt(time)];
   if(!cue.transition)return hint('当前还没有换面，请在新的镜头选择另一面。');
   if(show!=='live')switchMode('live');
   seekSec(Math.max(0,cue.start-.7));play()
  }));
  info('选择封面后点「从本镜换面」，再点「换图 / GIF」。同一面在全片共用。');
  if(s.dialStyle==='redraw'){menu('副武器',s,'sub',SUBS);menu('大招',s,'special',SPECS)}
  const q=numeric(0,100,Math.round(v.charge));row('电量 %',q,btn('记电量',()=>point('energy',+q.value)));
  row(btn('满槽',()=>edit(()=>{addPoint('energy',100);addPoint('full',1,s.me)})),btn('发动',()=>point('cast',1,s.me)),btn('耗尽',()=>point('energy',0)));
  info('入镜已经发动时保留余量。唱针抬起再落回，与满槽是两件事。');
  info('仅限非商用。使用他人动图前请核对授权并署名。');
  list(local.filter(e=>['full','cast','energy'].includes(e.kind)),e=>e.kind==='energy'?e.v+'%':e.kind==='cast'?'发动':'满槽')
 }else if(page==='音乐'){
  title('音乐与画面共用一条时间线');
  range('声谱增益',P,'vol',0,2,.05);
  const z=P.tracks.find(r=>r.t===time);const track=input('text',z?.title||''),artist=input('text',z?.artist||'');track.placeholder='歌名';artist.placeholder='歌手';
  row(track,artist,btn('显示歌名',()=>edit(()=>{P.tracks=P.tracks.filter(z=>z.t!==time);P.tracks.push({t:time,title:track.value,artist:artist.value,len:2.44})})));
  const lyric=prevOf(P.lyrics,time);const line=input('text',lyric?.units.find(r=>Math.abs(r[0]+lyric.t-time)<.009)?.[1]||'');line.placeholder='从当前帧进来的字或词';
  let style=lyric?.motion||'wave';row(line,select({wave:'起伏',flick:'滑入',drop:'落下',stamp:'弹起'},style,x=>style=x));
  row(btn('开新句',()=>{if(line.value)edit(()=>{
   const prev=prevOf(P.lyrics,time);
   if(prev&&prev.t<time)prev.len=Math.min(prev.len,time-prev.t);
   P.lyrics=P.lyrics.filter(z=>z.t!==time);
   P.lyrics.push({t:time,text:line.value,len:Math.min(3,P.length-time),units:[[0,line.value]],motion:style});
   P.lyrics.sort((a,b)=>a.t-b.t);syncLyrics()
  })}),btn('加到本句',()=>{const p=prevOf(P.lyrics,time);if(line.value&&p)edit(()=>{
   p.units=p.units.filter(x=>Math.abs(x[0]+p.t-time)>.00001);p.units.push([time-p.t,line.value]);p.units.sort((a,b)=>a[0]-b[0]);
   p.text=p.units.map(q=>q[1]).join('');p.len=Math.max(time-p.t+.45,p.len);syncLyrics()
  })}),btn('收句',()=>{const p=prevOf(P.lyrics,time);if(p)edit(()=>{p.len=time-p.t;syncLyrics()})}));
  const now=prevOf(P.lyrics,time),units=node('div');
  if(now&&time<now.t+now.len){
   title('逐字定位 · 点一个字回看');
   for(const u of now.units)units.append(btn(u[1],()=>seekSec(now.t+u[0]),time+.00001>=now.t+u[0]?'sel':''));
   $('panel').append(units)
  }
  info('完整合成会按字头入场，再用本人的击倒时刻强调已经唱出的词。LRC 由本地准备工具读取。');
  list(P.lyrics.filter(x=>x.t<s.end&&x.t+x.len>s.t),e=>e.text,P.lyrics)
 }else if(page==='团灭'){
  const w=P.wipes.find(onClip);
  title(w?'本镜 · '+kinds[w.style]:'本镜未标团灭');
  if(w)row(btn(fmt(w.t)+' 秒 · 定位复亮',()=>seekSec(w.t)),btn('看合成',()=>{if(!$('after').disabled){switchMode('after');seekSec(w.t-.6);play()}}));
  let style=w?.style||'relay';
  const opt=select(kinds,style,x=>style=x);opt.className='wide';row(opt);
  row(btn('把复亮放在当前帧',()=>{
   if(style==='quad04'&&!fourConfirmed(s,local,time))return hint('需要四条本人的确认，先检查动作页。');
   edit(()=>{P.wipes=P.wipes.filter(x=>!onClip(x));s.sweeps=[time];s.isQuad=style==='quad04';P.wipes.push({t:time,style,sourceId:s.sourceId});P.wipes.sort((a,b)=>a.t-b.t)})
  },'accent'),btn('撤掉',()=>edit(()=>{P.wipes=P.wipes.filter(x=>!onClip(x));s.sweeps=[];s.isQuad=false})));
  info('找原生 WIPEOUT 字样。整队清空用赤金叉，破罩信息密集时试墨压波，04 只给实际四杀。每镜最多一组。');
  if(s.carry){
   const added=local.filter(e=>e.count).length;
   row('入镜已有',String(s.carry),'新增',String(added),'累计',String(s.carry+added));
  } else title('本镜新增 '+local.filter(e=>e.count).length+' 条本人通知');
  info('实时页只看 HUD。完整演出和字幕请在导出的 MP4 里看。');
  list(local.filter(e=>e.count),e=>verbs[e.v]+' ×'+e.count)
 }else if(page==='图层'){
  title('整体与单独移动');
  range('整套缩放',P,'scale',.55,1.35,.01);
  row('当前层',select(captions,pickLayer,k=>{pickLayer=k;panel()}));
  const l=P.layers[pickLayer];
  row(btn(l.on?'隐藏这一层':'显示这一层',()=>edit(()=>l.on=!l.on)),btn('归位',()=>edit(()=>Object.assign(l,{x:0,y:0,z:1,on:true}))));
  range('水平',l,'x',-220,220,1);range('垂直',l,'y',-80,66,1);range('大小',l,'z',.4,1.7,.01);
  row(btn(P.signature?'隐藏签名':'显示签名',()=>edit(()=>P.signature=!P.signature)));
  info('签名读取 input/sign.png，左下横条出现时才贴入。唱臂与唱盘为同一组。顶层超出画面须重新检查。');
 }else{
  title('本镜原始入点');
  row(fmt(s.t)+' 秒','F '+s.out);
  info('先按镜头跳转，再点列表里的动作。点 −1f、+1f 确认开头。保存的 JSON 记录时间、队色和事件，外部换图要重新连接。');
  row(btn('回退一步',back),btn('另存工程',saveProject));
  title('本镜事件');
  list(local.filter(e=>e.kind!=='energy'),e=>verbs[e.v]||statuses[e.v]||({cast:'发动',full:'满槽',held:'蛤蜊',score:'分数',pen:'罚时'})[e.kind]||e.kind)
 }
}
function back(){if(undo.length){Object.assign(P,undo.pop());changed()}}
function choose(accept,fn){const pick=$('attach');pick.accept=accept;pick.value='';pick.onchange=async()=>{if(pick.files.length)try{await fn(pick.files[0])}catch(e){hint(e.message)}};pick.click()}
let readingImage = false;
function replaceImage(key) {
 if (readingImage) return hint('正在读取图片…');
 stop();
 choose('image/png,image/gif,image/webp,image/jpeg', async file => {
  readingImage = true;
  $('deliver').disabled = true;
  $('attach').disabled = true;
  hint('正在读取图片…');
  try {
   await attach(key, file);
   changed();
  } finally {
   readingImage = false;
   $('deliver').disabled = false;
   $('attach').disabled = false;
  }
 });
}
function restoreImage(k){releaseMedia(k);changed()}
function saveProject(){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify({...historyData(),sessionId:P.sessionId})],{type:'application/json'}));
 link.download='PoloHUD-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
function dialog(title,text){
 const d=$('modal');d.querySelector('h2').textContent=title;$('explain').textContent=text;d.showModal()
}
async function post(route,body){
 const r=await fetch(route,{method:'POST',headers:{'X-Polo':'34'},body});const msg=await r.text();if(!r.ok)throw Error(msg);return msg
}
async function deliver(){
 stop();
 dialog('导出到本地','MP4 含画面与音乐。透明 MOV 只有 HUD、歌词与已启用的签名。请保持窗口打开。');const type=select({film:'带声成片 MP4',alpha:'透明界面 MOV'},'film',()=>{});
 const dimensions=node('p',hud.width+' × '+(P.source?.cleanHeight??720),'time');
 $('explain').append(dimensions);
 const bar=node('progress');bar.max=P.ticks.length-1;
 const state=node('p');const run=btn('开始导出',async()=>{
  type.disabled=true;run.disabled=true;$('ok').disabled=true;let id;
  try{
   id=await post('begin',JSON.stringify(P));
   const count = P.ticks.length - 1;
   const framesPerBatch = Math.max(1, Math.min(10, Math.floor(12000000 / (hud.width * hud.height * 4))));
   for(let i = 0; i < count; i += framesPerBatch){
    const group = [];
    for(let z = i; z < Math.min(i + framesPerBatch, count); z++) group.push(paint(z));
    await post('batch/'+id,JSON.stringify(group));
    bar.value=i+group.length;state.textContent='界面　'+bar.value+' / '+bar.max
   }
   state.textContent=type.value==='alpha'?'正在生成透明层…':'正在合成底片、战况、歌词和声音…';
   const msg=await post((type.value==='alpha'?'alpha/':'finish/')+id,'');if(type.value==='film'){
     window.resultSource='export/'+id+'/PoloHUD.mp4';$('after').disabled=false;
    }
    state.textContent=msg;id=null;
  }catch(e){state.textContent=e.message}
  finally{if(id)await post('cancel/'+id,'').catch(()=>{});$('ok').disabled=false}
 },'accent');$('explain').append(type,bar,state,run)
}
// Load only editor settings. Keep the active recording, analysis, asset slots
// and frame clock owned by the current local session.
function readEdits(data) {
 const invalid = () => { throw Error('工程数据无效，请重新选择。'); };
 const bounded = (value, low, high) => {
  if (!Number.isFinite(value) || value < low || value > high) invalid();
  return value;
 };
 const integer = (value, low, high) => {
  if (!Number.isInteger(value)) invalid();
  return bounded(value, low, high);
 };
 const listOf = (value, max, min=0) => {
  if (!Array.isArray(value) || value.length > max || value.length < min) invalid();
  return value;
 };
 const flag = value => {
  if (typeof value !== 'boolean') invalid();
  return value;
 };
 const textValue = value => {
  if (typeof value !== 'string' || value.length > 4096) invalid();
  return value;
 };
 const pick = (value, choices) => {
  if (typeof value !== 'string' || !choices.includes(value)) invalid();
  return value;
 };
 const eventTime = value => bounded(value, 0, P.length);
 if (data.sessionId && data.sessionId !== P.sessionId) throw Error('请打开与本底片配套的工程 JSON');
 const inputScenes = listOf(data.scenes, 5000, 1);
 if (inputScenes.at(-1).end !== P.length) throw Error('请打开与本底片配套的工程 JSON');
 const sceneById = new Map();
 const scenes = inputScenes.map((source, i) => {
  const shot = structuredClone(template);
  shot.out = integer(source.out, 0, P.ticks.length - 2);
  shot.t = stampAt(shot.out);
  shot.end = eventTime(source.end);
  if (source.t !== shot.t || shot.t >= shot.end || shot.t !== (i ? inputScenes[i-1].end : 0)) invalid();
  shot.k = integer(source.k, 0, Number.MAX_SAFE_INTEGER);
  if (sceneById.has(shot.k)) invalid();
  sceneById.set(shot.k, shot);
  shot.mode = pick(source.mode, Object.keys(options));
  shot.color = listOf(source.color, 2, 2).map(c => {
   if (!/^#[0-9a-f]{6}$/i.test(textValue(c))) invalid();
   return c;
  });
  shot.clockMode = pick(source.clockMode, ['native','remain','up','ot']);
  shot.dialStyle = pick(source.dialStyle, ['native','vinyl','redraw']);
  if (source.coverIndex != null) shot.coverIndex = integer(source.coverIndex, 0, P.vinyl.covers.length-1);
  else delete shot.coverIndex;
  shot.sub = pick(source.sub, Object.keys(SUBS));
  shot.special = pick(source.special, Object.keys(SPECS));
  shot.charge = bounded(source.charge, 0, 100);
  shot.me = integer(source.me, 0, 7);
  shot.scoreVisible = flag(source.scoreVisible);
  for (const key of ['score','pen','held']) {
   shot[key] = listOf(source[key], 2, 2).map(n => integer(n, 0, 100));
  }
  shot.centers = listOf(source.centers, 8, 8).map(n => bounded(n, 0, 1280));
  listOf(source.players, 8, 8).forEach((player, n) => {
   shot.players[n].status = pick(player.status, Object.keys(statuses));
  });
  shot.sweeps = [];
  shot.isQuad = false;
  shot.carry = integer(source.carry ?? 0, 0, 3);
  if (source.mainAction != null) shot.mainAction = pick(source.mainAction,animatedMains);
  return shot;
 });
 const events = listOf(data.events, 50000).map(event => {
  const shot = sceneById.get(event.k);
  const t = eventTime(event.t);
  if (!shot || t < shot.t || t >= shot.end) invalid();
  const kind = pick(event.kind, ['state','action','cast','full','energy','score','pen','held']);
  const i = integer(event.i ?? 0, 0, ['score','pen','held'].includes(kind) ? 1 : 7);
  let v;
  if (kind === 'action') v = pick(event.v, Object.keys(verbs));
  else if (kind === 'state') v = pick(event.v, Object.keys(statuses));
  else v = bounded(event.v, 0, 100);
  const count = kind === 'action' ? integer(event.count ?? 0, 0, 99) : 0;
  return {t, kind, i, v, count, k:shot.k};
 }).sort((a,b) => a.t-b.t);
 const wipes = listOf(data.wipes, scenes.length).map(wipe => {
  const t = eventTime(wipe.t);
  const style = pick(wipe.style, Object.keys(kinds));
  const shot = scenes.find(s => s.t <= t && t < s.end);
  if (!shot || shot.sweeps.length) invalid();
  shot.sweeps = [t];
  shot.isQuad = style === 'quad04';
  if (shot.isQuad && !fourConfirmed(shot,events,t)) invalid();
  return {t, style, sourceId: shot.sourceId};
 });
 const layers = {};
 for (const key of Object.keys(P.layers)) {
  const layer = data.layers[key];
  layers[key] = {on:flag(layer.on), x:bounded(layer.x,-220,220), y:bounded(layer.y,-80,66), z:bounded(layer.z,.4,1.7)};
 }
 const tracks = listOf(data.tracks, 5000).map(track => ({
  t:eventTime(track.t), len:bounded(track.len,0,P.length+3),
  title:textValue(track.title), artist:textValue(track.artist)
 }));
 const lyrics = listOf(data.lyrics, 20000).map((line, n) => {
  const t = eventTime(line.t);
  const len = bounded(line.len, 0, P.length+3);
  const motion = pick(line.motion ?? 'drop', ['drop','wave','stamp','flick']);
  const units = listOf(line.units, 512, 1).map(pair => {
   const [offset, word] = listOf(pair, 2, 2);
   return [bounded(offset, 0, P.length), textValue(word)];
  }).sort((a,b) => a[0]-b[0]);
  const text = textValue(units.map(unit => unit[1]).join(''));
  return {n, t, len, motion, units, text, responses:[]};
 }).sort((a,b) => a.t-b.t);
 return {scenes, events, wipes, layers, tracks, lyrics, signature:flag(data.signature),
         scale:bounded(data.scale, .55, 1.35), vol:bounded(data.vol, 0, 2)};
}

async function enter(){
 await boot();template=structuredClone(P.scenes[0]);
 const config=await (await fetch('config.json')).json();
 $('project').textContent=config.name;window.resultSource=config.resultSource;
 $('before').disabled=!config.before;$('after').disabled=!config.result;
 $('before').onclick=()=>switchMode('before');$('live').onclick=()=>switchMode('live');$('after').onclick=()=>switchMode('after');
 $('head').oninput=()=>jump(+$('head').value);$('minus').onclick=()=>jump(atFrame-1);$('plus').onclick=()=>jump(atFrame+1);
 $('go').onclick=play;$('save').onclick=saveProject;$('deliver').onclick=deliver;
 $('read').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  if (file.size > 16 * 1024 * 1024) return hint('导入的工程超过 16 MB。');
  stop();
  try {
   const edits = readEdits(JSON.parse(await file.text()));
   checkpoint();
   Object.assign(P, edits);
   syncLyrics();
   changed();
   jump(0);
  } catch (error) {
   hint(error.message === '请打开与本底片配套的工程 JSON' ? error.message : '工程数据无效，请重新选择。');
  }
 };
 $('help').onclick=async()=>{
  stop();const txt=await(await fetch('agent.txt')).text();dialog('给本地助手的委托',txt);
  $('explain').append(node('br'),btn('复制委托',async()=>{await navigator.clipboard.writeText(window.PoloLocale.agentBrief(txt));hint('已复制到剪贴板')},'accent'))
 };
 $('ok').onclick=()=>$('modal').close();
 window.addEventListener('keydown',e=>{if(e.target.matches('input,select,button')||$('modal').open)return;
 if(e.code==='Space'){e.preventDefault();play()}if(e.key==='ArrowLeft')jump(atFrame-1);if(e.key==='ArrowRight')jump(atFrame+1)});
 player.src='input/mix.m4a';
 rail();switchMode('live');jump(0);window.readyHUD=true
}
enter().catch(e=>hint('加载失败：'+e.message));

window.openWindowForScene=(p,t,v,i)=>{switchMode(v);slot=i;page=p;seekSec(t)};
})()