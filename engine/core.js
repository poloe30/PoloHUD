const $=id=>document.getElementById(id);
const media={};
let analysis=null;
function drawSheet(){return false}
const sprites=new Map();
function overlay(k,x,y,w,h){
 const a=media[k];if(!a)return false;
 const i=a.image||a.frames.find(z=>z.until>tm%a.duration)?.frame;if(!i)return false;
 const f=Math.min(w/i.width,h/i.height);
 C.drawImage(i,x-i.width*f/2,y-i.height*f/2,i.width*f,i.height*f);return true
}
async function attach(k,file){
 const src=URL.createObjectURL(file);
 try{
 if(file.type==='image/gif'&&window.ImageDecoder){
   const dec=new ImageDecoder({type:file.type,data:await file.arrayBuffer()});
   await dec.tracks.ready;
   const frames=[];let duration=0;
   for(let i=0;i<dec.tracks.selectedTrack.frameCount;i++){
    const {image}=await dec.decode({frameIndex:i});
    duration+=(image.duration||80000)/1e6;
    frames.push({until:duration,frame:await createImageBitmap(image)});image.close()
   }
   media[k]={frames,duration};dec.close()
 }else{
   const image=new Image();image.src=src;await image.decode();media[k]={image}
 }
 }finally{URL.revokeObjectURL(src)}
}
async function use(project){
 P=project;audioMap=P.spectral;window.onlyTime=false;
 await Promise.all([readHandIcons(),preloadDisc(),document.fonts.ready]);
}
const hud=document.getElementById('canvas');
async function boot(){
 await use(await (await fetch('/project.json')).json());
 window.isReady=true;
}
function paint(i){
 const t=P.ticks[i]/48000;
 render(hud,t);
 return hud.toDataURL('image/png').split(',')[1]
}
