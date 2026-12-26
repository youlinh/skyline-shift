import {makeWorld} from './world.js'
import {Course,GAP,clamp,blocks} from './run.js'
import {makeAudio} from './audio.js'
const get=id=>document.getElementById(id)
const load=(key,value)=>{try{return localStorage.getItem('shift3.'+key)??value}catch{return value}}
const save=(key,value)=>{try{localStorage.setItem('shift3.'+key,value)}catch{}}
const audio=makeAudio()
let mode='loading',world,run,best=Number(load('best',0))||0,enabled=load('sound','1')!=='0',message='',timer=0,oldBest=best,last=0,ended=0
const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
for(const key of document.querySelectorAll('kbd'))key.innerHTML='<svg><use href="#key"/></svg>'
function control(id,name,label){
 const b=get(id);b.setAttribute('aria-label',label);b.title=label
 b.querySelector('use').setAttribute('href','#'+name)
}
function sound(activate=false){
 audio.set(enabled,mode==='play')
 if(activate&&enabled){try{audio.init();audio.set(enabled,mode==='play')}catch{enabled=false}}
 control('sound',enabled?'speaker':'silent',enabled?'关闭音效':'开启音效')
}
function state(n){
 mode=n;document.body.dataset.state=mode
 get('load').hidden=true
 get('home').hidden=mode!=='home';get('home').classList.toggle('show',mode==='home')
 get('tools').hidden=!['play','home','paused'].includes(mode)
 get('pauseButton').hidden=mode!=='play'
 get('full').hidden=mode==='play'||!document.documentElement.requestFullscreen
 get('hud').hidden=!['play','end'].includes(mode)
 get('overlay').hidden=!['help','paused','results'].includes(mode)
 get('manual').hidden=mode!=='help';get('results').hidden=mode==='help'
 get('best').textContent=best.toLocaleString('zh-CN')
 if(mode==='paused'||mode==='results'){
   get('resultTitle').textContent=mode==='paused'?'已暂停':'本局结束'
   get('resumeText').textContent=mode==='paused'?'继续奔跑':'再跑一次'
   get('retry').hidden=mode!=='paused'
   get('finalD').textContent=Math.floor(run.d);get('finalC').textContent=run.coins;get('finalB').textContent=best
   get('newBest').hidden=mode!=='results'||Math.floor(run.d)<=oldBest
 }
 if(mode!=='play'&&mode!=='end'){
   get('impact').style.opacity=0;get('speed').style.opacity=0
 }
 sound()
}
function info(text,dur){message=text;timer=dur}
function signal(type,obj){
 audio.fx(type)
 if(type==='coin')world.sparks(run.x,run.y+1,-.3,5)
 if(type==='guard'||type==='magnet'){
   info(type==='guard'?'护盾已开启':'磁铁 · 自动吸附金币',1.4)
   world.sparks(run.x,1,-.2,23,type==='guard'?0x5eeaff:0xff4ca1)
 }
 if(type==='hurt'||type==='break'){
   info(type==='break'?'护盾抵挡了碰撞':obj.lost?'撞上障碍  −'+obj.lost+' 金币':'撞上障碍',.99)
   world.sparks(obj.x,1,-.2,45,type==='hurt'?0xff5b26:0x15f7ff)
 }
 if(type==='over'){
   if(Math.floor(run.d)>best){best=Math.floor(run.d);save('best',best)}
   ended=0;timer=0;state('end')
 }
}
function home(){
 run=new Course(794,signal);state('home');last=performance.now()
}
function play(){
 sound(true);oldBest=best;run=new Course(Math.floor(Math.random()*4294967295),signal)
 timer=0;ended=0;finger=null;state('play');audio.fx('start');last=performance.now();hud()
}
function pause(){
 if(mode==='play'){state('paused');ended=0}
 else if(mode==='paused'){last=performance.now();state('play')}
}
function setText(id,v){let el=get(id);if(el.textContent!==String(v))el.textContent=v}
let previousBuff=''
function hud(){
 setText('meters',Math.floor(run.d));setText('bank',run.coins)
 for(let i=0;i<3;i++)get('life').children[i].classList.toggle('off',i>=run.lives)
 const buff=(run.shield?'<span class="cyan">护盾</span>':'')+(run.pull>0?'<span class="pink">磁铁 '+Math.ceil(run.pull)+'s</span>':'')
 if(previousBuff!==buff){get('buff').innerHTML=buff;previousBuff=buff}
 get('bank').style.transform='scale('+(1+run.flash*1.38)+')'
 get('impact').style.opacity=run.shake*2.15
 get('speed').style.opacity=clamp((run.v-16)*.065+run.lateral*.34+.16*run.y)
 let hint=timer>0?message:'';get('hint').classList.remove('urgent')
 if(!hint&&run.d<149&&mode==='play'){
   const item=run.items.find(x=>blocks.includes(x.type)&&x.i<=2&&x.l===run.lane&&!x.gone&&x.d-run.d>0&&x.d-run.d<run.v*1.63)
   if(item){
     const delta=(item.d-run.d)/run.v
     const now=delta<.69
     if(item.type==='bar'&&run.flight<0)hint=now?((coarse?'上滑':'↑')+'  现在跳跃'):'前方有矮栏'
     if(item.type==='gate'&&!run.slide)hint=now?((coarse?'下滑':'↓')+'  现在滑铲'):'前方有横杆'
     if(item.type==='wall')hint=(coarse?'左右滑动':'←  →')+'  换道避开'
     get('hint').classList.toggle('urgent',now||item.type==='wall')
   }
 }
 setText('hint',hint);get('hint').hidden=!hint
}
const act=d=>{if(mode==='play')run.act(d)}
get('start').onclick=play;get('begin').onclick=play
get('resume').onclick=()=>mode==='results'?play():pause()
get('help').onclick=()=>state('help')
get('closeHelp').onclick=()=>state('home')
get('retry').onclick=play;get('exit').onclick=home;get('pauseButton').onclick=pause
get('sound').onclick=()=>{enabled=!enabled;save('sound',enabled?'1':'0');sound(true);if(enabled)audio.fx('coin')}
get('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{get('full').hidden=true}
}
document.addEventListener('fullscreenchange',()=>{control('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'退出全屏':'全屏')})
const keys={ArrowUp:2,KeyW:2,Space:2,ArrowDown:-2,KeyS:-2,ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||mode==='loading')return
 const key=e.code
 if(!keys[key]&&!['Enter','Escape','KeyP','KeyR'].includes(key))return
 if(e.target.tagName==='BUTTON'&&(key==='Enter'||key==='Space')&&e.target.matches(':focus-visible')&&mode!=='play')return
 e.preventDefault();if(e.repeat)return
 if(key==='Escape'||key==='KeyP'){if(mode==='help')state('home');else pause();return}
 if(key==='KeyR'&&['paused','results'].includes(mode)){play();return}
 if(mode==='play'){if(keys[key])act(keys[key])}
 else if(['Enter','Space'].includes(key)){if(mode==='paused')pause();else if(mode!=='end')play()}
})
for(const b of document.querySelectorAll('button'))b.addEventListener('click',()=>b.blur())
let finger=null
function motion(e,end=false){
 if(!finger||finger.id!==e.pointerId||mode!=='play')return
 const dx=e.clientX-finger.x,dy=e.clientY-finger.y
 const min=clamp(Math.min(innerHeight,innerWidth)*.045,16,34)
 if(Math.max(Math.abs(dx),Math.abs(dy))>=min){
   act(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):-2*Math.sign(dy))
   finger=null
 }else if(end){
   if(performance.now()-finger.t<310)act(2)
   finger=null
 }
}
const canvas=get('game')
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='play'||!e.isPrimary)return
 finger={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}
 try{canvas.setPointerCapture(e.pointerId)}catch{}
})
canvas.addEventListener('pointermove',e=>motion(e))
canvas.addEventListener('pointerup',e=>motion(e,true))
canvas.addEventListener('pointercancel',()=>finger=null)
canvas.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('blur',()=>{if(mode==='play')pause();finger=null})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();last=performance.now()})
let repaint=true
window.addEventListener('resize',()=>repaint=true)
function update(now){
 requestAnimationFrame(update)
 if((mode==='paused'||mode==='help'||mode==='results')&&!repaint){last=now;return}
 if(mode==='home'&&now-last<1000/30&&!repaint)return
 repaint=false
 let real=Math.max(0,(now-last)/1e3);last=now
 const dt=Math.min(.077,real)
 if(mode==='play'){
   timer-=dt
   const n=Math.ceil(dt*120)
   for(let i=0;i<n&&mode==='play';i++)run.tick(dt/n)
   hud();audio.loop(run)
 }else if(mode==='end'){
   ended+=dt;run.shake=Math.max(0,run.shake-dt);hud()
   if(ended>.81){state('results');return}
 }
 world.draw(run,mode==='help'?'home':mode,dt,real)
}
async function startGame(){try{
 world=await makeWorld(canvas);home();world.draw(run,'home',0,0);requestAnimationFrame(update)
}catch(error){
 console.error(error)
 get('load').hidden=false;get('loadingText').textContent='3D 载入失败，请在支持 WebGL 2 的浏览器中打开。'
}
};startGame()
