export function makeAudio(){
 let ctx,output,noise,bed,rail,playing=false,on=true
 function init(){
   if(!on||!(window.AudioContext||window.webkitAudioContext))return
   if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   output=ctx.createGain();output.gain.value=.54;output.connect(ctx.destination)
   noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate)
   const buf=noise.getChannelData(0)
   for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1
   const n=ctx.createBufferSource();n.buffer=noise;n.loop=true
   rail=ctx.createBiquadFilter();rail.type='lowpass';rail.frequency.value=221
   bed=ctx.createGain();bed.gain.value=0;n.connect(rail).connect(bed).connect(output);n.start()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function whoosh(freq,end,duration,vol,kind='noise',delay=0){
   if(!ctx||!on)return
   let t=ctx.currentTime+delay,gain=ctx.createGain(),note,filter
   if(kind==='noise'){
     note=ctx.createBufferSource();note.buffer=noise
     filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.84
     note.connect(filter).connect(gain)
   }else{
     note=ctx.createOscillator();note.type=kind;note.connect(gain);filter=note
   }
   filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
   gain.connect(output);note.start(t);note.stop(t+duration+.01)
 }
 function fx(type){
   if(!on||!ctx)return
   if(type==='coin'){whoosh(1420,1820,.112,.112,'sine');whoosh(2910,3330,.094,.048,'sine',.009)}
   if(type==='land'||type==='start'){whoosh(153,48,.23,.24,'sine');whoosh(760,220,.14,.28)}
   if(type==='shift')whoosh(1330,210,.29,.24)
   if(type==='jump')whoosh(310,1810,.43,.31)
   if(type==='slide')whoosh(1100,131,.54,.42)
   if(['guard','magnet','break'].includes(type)){whoosh(261,1976,.4,.164,'sine');whoosh(660,6280,.4,.18)}
   if(type==='hurt'){whoosh(2430,76,.53,.75);whoosh(155,31,.48,.52,'triangle')}
   if(type==='over')whoosh(252,32,.68,.37,'sawtooth')
 }
 function set(enabled,running){
   on=enabled;playing=running
   if(ctx){output.gain.setTargetAtTime(on?.54:0,ctx.currentTime,.018);bed.gain.setTargetAtTime(playing?.137:0,ctx.currentTime,.07)}
 }
 let prev=0
 function loop(o){
   if(!ctx||!on||!playing)return
   const k=Math.floor(o.d/8)
   if(k!==prev){whoosh(200,64,.1,.174);whoosh(361,78,.082,.12,'noise',.079);prev=k}
   rail.frequency.value=110+o.v*8
 }
 return {init,fx,set,loop}
}
