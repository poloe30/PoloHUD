
// A cue contains only sung units. Never draw future glyphs, even as low-opacity outlines.
function voicedWords(){
 const song=S.track;if(song&&tm<song.t+song.len){liveWords();return}
 const a=S.lyr;if(!a||!a.text||tm>=a.t+a.len)return;
 const age=tm-a.t,styles=['flick','drop','wave','stamp'];
 const style=a.motion||styles[((P.lyricSeed||0)+Math.round(a.t*121))%4];
 const seq=a.units||[[0,a.text]],out=clamp((age-a.len+.18)/.18);
 let words=seq.map(q=>String(q[1])),col=S.color[0],accent=S.color[1];
 let size=style==='stamp'?24:style==='wave'?21:22;
 if(S.mode==='zone')size*=.90;
 C.save();C.font=(style==='stamp'||style==='flick'?'italic ':'')+'900 '+size+'px "Yu Gothic","Microsoft YaHei UI",Arial';C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';
 let widths=words.map(s=>C.measureText(s).width),total=widths.reduce((a,b)=>a+b,0)+1.5*(words.length-1),scale=Math.min(1,380/total);
 C.scale(scale,scale);let x=-total/2;let peak=0;
 for(let i=0;i<words.length;i++){
  let text=words[i],start=seq[i][0],w=widths[i],dt=age-start;
  if(dt<0)break;
  let f=clamp(dt/.135),jump=Math.sin(Math.PI*f),p=smooth(f),z=1;
  let exit=smooth(out),dy=0,dx=0,rot=0;
  if(style==='drop'){dy=-7*(1-p)+8*exit;rot=(i%2?1:-1)*.16*(1-p+exit);z=.89+.11*p+.1*jump}
  if(style==='flick'){dx=8*(1-p)-13*exit;dy=-2*jump;rot=-.07*(1-p)}
  if(style==='wave'){dy=-4*jump+6*exit*Math.cos(i);rot=.11*jump;z=.95+.05*p+.12*jump}
  if(style==='stamp'){z=.76+.24*p+.2*jump-.16*exit;dy=3*(1-p);rot=(i%2?1:-1)*.16*jump}
  at(x+w/2+dx,dy,()=>{
   C.globalAlpha*=smooth(dt/.052)*(1-exit);C.shadowColor='#09081b9e';C.shadowBlur=3.7;C.shadowOffsetY=1.7;
   C.strokeStyle='#171429';C.lineWidth=4.1;C.strokeText(text,0,0);C.shadowOffsetY=0;
   let fresh=(i===seq.length-1||age<seq[i+1][0])&&dt<.44;
   if(fresh){glow(col,6*FX);C.fillStyle=grad(-12,22,WHITE,'#fff985','#ffdc68')}
   else{glow(BLACK,0);C.fillStyle=grad(-12,26,WHITE,WHITE,style==='drop'?'#d3fbff':'#ffe4ff')}
   C.fillText(text,0,0);
   if(dt<.19&&dt>.02)gleam(w*.49,-10,3.6*(1-f),WHITE)
  },rot,z);
  peak=x+w;x+=w+1.5;
 }
 if(age>seq[0][0]&&style==='flick'){
  C.globalAlpha*=(1-smooth(out))*.85;line(-total/2,15,peak,15,col,1.2);inkStar(peak,15,2.4,WHITE)
 }
 C.restore()
}
function voiceControls(){
 let a=prevOf(P.lyrics,time);if(!a||time>=a.t+a.len){info('定位到已有歌词期间，可以调整分音和进退方式。');return}
 title('按听见的字音揭开');
 select('句式',a,'motion',{'':'按句变化',flick:'侧向掠入',drop:'落下轻弹',wave:'波浪逐字',stamp:'印字收束'});
 let o={line:(a.units||[[0,a.text]]).map(r=>r[0].toFixed(3)+'|'+r[1]).join('\n')};
 let field=document.createElement('textarea');field.rows=5;field.style.width='100%';field.value=o.line;add(field);
 info('每行填距本句起点的秒数、竖线和已唱出的字。无录音对齐信息时只在手动起点整句进入。');
 add(row(button('应用分音',()=>{const rows=field.value.split('\n').filter(Boolean).map(s=>{let i=s.indexOf('|');return [i<1?NaN:Number(s.slice(0,i)),s.slice(i+1)]});
 if(!rows.length||rows.some(([v,t],i)=>!Number.isFinite(v)||!t||v<0||v>=a.len||(i&&v<rows[i-1][0])))return note('请按时间先后填写，时间要在本句内。');
 a.units=rows;a.text=rows.map(v=>v[1]).join('');refresh()}),button('换一组动效',()=>{a.motion=['flick','drop','wave','stamp'].filter(k=>k!==a.motion)[Math.floor(Math.random()*3)];refresh()})));
}
