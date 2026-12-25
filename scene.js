const get=id=>document.getElementById(id);
const audio=document.querySelector('audio'),object=get('object'),motion=get('motion'),music=get('music');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,opened=false,musicEnabled=true,mode=0;
const duration=7.95;
const revealLocation=gl.getUniformLocation(program,'reveal');
let elapsed=0,reveal=0,last=performance.now(),hover=0,turn=0,target=0,burst=0;
const gift=geometry(buildGift);
const deliveries=[];
const windLocation=gl.getUniformLocation(program,'wind');
let tree;
function musicLabel(){
  const label=musicEnabled?'Music on':'Music off';
  music.querySelector('span').textContent=label;
  music.ariaLabel=label;
  music.title=musicEnabled?'Turn music off':'Turn music on';
}
audio.volume=.55;
function startMusic(){
  if(!musicEnabled || !audio.paused)return;
  audio.play().catch(error=>{
    if(!musicEnabled || error.name==='AbortError')return;
    if(error.name==='NotAllowedError'){
      music.title='Music enabled. Interact with the scene to start playback.';
      return;
    }
    musicEnabled=false;
    musicLabel();
    music.title='Unable to play music. Try again.';
  });
}
audio.onplaying=musicLabel;
musicLabel();
startMusic();
// Browsers can require a user gesture before allowing audible playback.
function unlockMusic(event){
  if(!music.contains(event.target))startMusic();
}
document.addEventListener('click',unlockMusic,true);
document.addEventListener('keydown',unlockMusic,true);
music.onclick=()=>{
  musicEnabled=!musicEnabled;
  musicLabel();
  if(musicEnabled)startMusic();else audio.pause();
};
function motionLabel(){
  motion.ariaLabel=motion.title=paused?'Resume animation':'Pause animation';
  motion.querySelector('path').setAttribute('d',paused?'M7 4L20 12 7 20Z':'M8 5v14M16 5v14');
}
motionLabel();
motion.onclick=()=>{paused=!paused;motionLabel();draw(0)};
reduced.onchange=e=>{paused=e.matches;motionLabel();draw(0)};
function setScene(open){
  opened=open;
  if(open)reveal=0;
  mode=0;
  document.body.classList.toggle('open',opened);
  document.querySelector('h1').innerHTML=open?'Merry <em>Christmas</em>':'A Christmas <em>Wish</em>';
  get('prompt').textContent=open?'Skip animation':'Open your gift';
  get('again').hidden=true;
  object.focus({preventScroll:true});
  draw(0);
}
object.onclick=()=>{
  if(opened && reveal<duration){
    reveal=duration;
    draw(0);
  }else if(opened){
    mode=(mode+1)%3;burst=1;
    object.ariaLabel='Change the lights. Current color is '+['warm gold','ice blue','multicolor'][mode];
    draw(0);
  }else{
    tree??=geometry(buildTree);
    setScene(true);
  }
};
get('again').onclick=()=>{object.removeAttribute('aria-label');setScene(false)};
document.onpointermove=e=>{target=e.clientX/innerWidth-.5};
document.onpointerleave=()=>{target=0};
function resize(){
  const ratio=Math.min(devicePixelRatio,2,2100/Math.max(innerWidth,innerHeight));
  gl.canvas.width=Math.round(innerWidth*ratio);
  gl.canvas.height=Math.round(innerHeight*ratio);
  gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
  landscape(gl.canvas.width,gl.canvas.height);
  draw(0);
}
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
// The same moving air carries the snow and every parcel after it leaves Santa.
const air=t=>1.45*Math.sin(.74*t)+.31*Math.sin(1.93*t);
function drawDeliveries(focal,aspect,shift){
  for(let i=deliveries.length-1;i>=0;i--){
    const box=deliveries[i];
    const age=elapsed-box.time;
    if(age>=2.9){deliveries.splice(i,1);continue}
    const fall=clamp(age/2.4);
    const drift=(shift-air(box.time))*.042;
    const x=box.x+box.speed*.45*(1-Math.exp(-age/.45))+drift;
    const y=box.y+(.63-box.y)*fall*(.28+.72*fall);
    const depth=16+fall*3;
    const roll=-box.speed*2+drift*4+.24*Math.sin(age*4);
    uniform('parcel',2*x-1,1-2*y,depth,roll);
    if(fall<1){
      const size=Math.min(.019,.032*aspect)*16/focal;
      const scale=size*(1-ease((fall-.86)/.14));
      gift(-.45+age*1.7,scale,-scale);
    }
    if(age>2.1)magic(0,1,(age-2.1)/.8,4);
  }
  uniform('parcel',0,0,0,0);
}
function draw(dt){
  const aspect=innerWidth/innerHeight;
  elapsed+=dt;
  if(paused)reveal=opened?duration:0;
  else reveal=Math.min(duration,Math.max(0,reveal+dt*(opened?1:-6)));
  if(opened && reveal===duration && get('again').hidden){
    get('again').hidden=false;
    get('prompt').textContent='Change the lights';
  }
  const zoom=ease(reveal/1.85),rise=ease((reveal-1)/3.9);
  const flash=Math.sin(zoom*Math.PI);
  const focal=Math.min(1.22,aspect*1.99);
  const base=.695+.035*zoom+.108*rise-Math.max(0,1-focal/1.22)*.16;
  const pitch=.294-.24*zoom;
  const distance=11.1-3.05*zoom+1.5*rise-.8*flash;
  const over=object.matches(':hover,:focus-visible')?1:0;
  hover+=((paused?0:over)-hover)*Math.min(1,dt*8);
  turn+=(target-turn)*Math.min(1,dt*5);
  burst=Math.max(0,burst-dt*1.8);
  get('sky').style.transform='scale('+(1+.23*zoom+.07*flash)+')';
  const shift=air(elapsed);
  const gust=(air(elapsed+.02)-shift)/.02;
  const drop=flySanta(elapsed,zoom,gust);
  if(drop)deliveries.push(drop);
  const streak=elapsed%12;
  get('meteor').style.transform='translate('+streak*34+'vw,'+streak*9+'vw) rotate(-165deg)';
  get('meteor').style.opacity=streak<1.5?Math.sin(streak*Math.PI/1.5):0;
  get('shadow').style.top=100*(base+.014)+'%';
  get('halo').style.top=100*(base-.08-.14*zoom)+'%';
  get('halo').style.opacity=.74+.25*Math.sin(elapsed*2)+flash;
  const fade=paused?1:opened?ease((reveal-7.35)/.6):1-ease(reveal);
  get('heading').style.opacity=fade;
  get('heading').style.transform='translateY('+(1-fade)*-20+'px)';
  get('prompt').style.opacity=opened?1:fade;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  uniform('camera',distance,pitch,1-2*base,focal);
  uniform('frame',aspect,gl.canvas.height,elapsed,mode);
  gl.uniform2f(windLocation,shift,gust);
  gl.uniform1f(revealLocation,reveal);
  const travel=reveal/2.45;
  if(travel<.4){
    const scale=(1-ease((travel-.18)/.22))*(1+.065*hover+.12*Math.sin(travel*8));
    gift(-.48+.09*Math.sin(elapsed*.81)+turn*.46+ease(travel*2.5)*3,scale,.035+.033*Math.sin(elapsed*2.1)+hover*.1+travel*1.9);
  }
  if(reveal>.78)tree((rise-1)*1.6+turn*1.65+.16*Math.sin(elapsed*.51),1,0);
  drawDeliveries(focal,aspect,shift);
  magic(0,1+flash*2+burst,0,3);
  snow(0,1,0,1);
}
function tick(now){
  if(!paused)draw(Math.min(.1,(now-last)/1000));
  last=now;
  requestAnimationFrame(tick);
}
window.onresize=resize;
resize();
requestAnimationFrame(tick);
