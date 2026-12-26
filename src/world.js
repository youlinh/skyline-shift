import * as T from 'three'
import {group,PI} from './parts.js'
import {city,makeSky} from './city.js'
import {trains} from './train.js'
import {pickups} from './items.js'
import {makeRunner} from './runner.js'
import {clamp,ease} from './run.js'
export async function makeWorld(canvas){
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',stencil:false})
 if(!context)throw new Error('webgl2')
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false})
 const scene=new T.Scene(),actors=new T.Scene()
 const camera=new T.PerspectiveCamera(54,1,.08,360)
 const loader=new T.TextureLoader()
 const [sky,walls]=await Promise.all([loader.loadAsync(SKY),loader.loadAsync(WALL)])
 sky.colorSpace=walls.colorSpace=T.SRGBColorSpace
 scene.fog=new T.FogExp2(0xf6b487,.00675)
 const bg=makeSky(scene,sky)
 const reflections=new T.WebGLRenderTarget(384,256,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
 const light=new T.HemisphereLight(0xfff2db,0xa1b7e8,1.93)
 const key=new T.DirectionalLight(0xffd095,3.4);key.position.set(6,8,-9)
 const rim=new T.DirectionalLight(0xffa743,3.1);rim.position.set(1,2,-8)
 const fill=new T.DirectionalLight(0xc8deff,1.12);fill.position.set(-4,3,4)
 scene.add(light,key,rim,fill)
 const surroundings=city(scene,walls)
 const road=trains(scene,sky,reflections.texture)
 const items=pickups(scene)
 const model=makeRunner(scene)
 const ambient=new T.HemisphereLight(0xffefd3,0xffe1c2,2.5);actors.add(ambient,fill.clone())
 const size=road.roof.uniforms.size.value
 let current=null,time=0,transition=0,camX=0,camY=0,camRoll=0,fall=0
 let w=0,h=0,ratio=1,quality=1,frames=0,elapsed=0,reflect=true
 function resize(q=quality){
   const width=canvas.clientWidth,height=canvas.clientHeight
   w=width;h=height
   ratio=Math.max(.68,Math.min(devicePixelRatio,1.94,Math.sqrt(2350000/(w*h))))*q
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   camera.aspect=w/h;camera.updateProjectionMatrix()
   renderer.getDrawingBufferSize(size)
 }
 resize()
 function draw(o,mode,dt,real){
   if(canvas.clientWidth!==w||canvas.clientHeight!==h)resize()
   time+=dt
   const menu=mode==='home',playing=mode==='play'
   if(menu||current!==o){transition=0;fall=0;camX=0;camY=0;camRoll=0;current=o}
   else transition=clamp(transition+dt*1.22)
   if(mode==='end')fall=clamp(fall+dt*1.43)
   if(menu&&quality<1){quality=1;resize();frames=0;elapsed=0}
   if(playing&&real>0&&real<2.5){
     frames++;elapsed+=real
     if(elapsed>1.36||frames>=3&&elapsed>.64){
       let fps=frames/elapsed
       if(fps<15&&quality>.57){
         quality=.56;reflect=false;resize()
       }else if(fps<33&&quality>.62){
         quality=Math.max(.6,quality-.19);resize();if(fps<24)reflect=false
       }else if(fps>55&&quality<1){quality=Math.min(1,quality+.075);resize()}
       elapsed=0;frames=0
     }
   }
   const play=ease(transition),idle=1-play,portrait=camera.aspect<.96
   const narrow=clamp((1.15-camera.aspect)/.57)
   const drift=Math.sin(time*.42)
   camX+=(o.x*.85-camX)*(1-Math.exp(-dt*9))
   camY+=(o.y*.35-camY)*(1-Math.exp(-dt*9))
   camRoll+=((o.x*.004+(o.x-camX)*.02)-camRoll)*(1-Math.exp(-dt*7))
   let startX=portrait?-.12:-.525*camera.aspect
   let startZ=portrait?4.78:3.65
   let startY=portrait?1.84:1.66
   const speed=clamp((o.v-13)/15)
   let shake=o.shake*.11
   const zz=(startZ+.052*drift)*idle+play*(5.46+1.56*narrow+.14*speed)+.54*fall
   camera.position.set(startX*idle+camX*play+shake*Math.sin(76*time),startY*idle+play*(2.91+.69*narrow+camY)+shake*Math.cos(91*time)+.009*Math.sin(time*2.64)+.013*play*Math.sin(time*19),zz)
   const angle=(portrait?.138:.126)*idle+(.213-.012*narrow+.011*speed)*play, yaw=(portrait?.005:.063)*idle-.023*(o.x-camX)*play
   camera.rotation.order='YXZ'
   camera.rotation.set(-angle,yaw,camRoll+.003*idle*drift)
   camera.fov=(portrait?51:48.5)*idle+(54+4*narrow+4*speed)*play
   camera.updateProjectionMatrix()
   let hz=.5+Math.tan(angle)/Math.tan(camera.fov*PI/360)*.5
   bg.set(camera.aspect,hz,.044+portrait*.025-yaw*.32,camera.rotation.z)
   const distance=o.d
   model.pose(o,time,dt,menu,ease(fall))
   road.roof.uniforms.player.value.set(o.x,o.y,0)
   road.update(distance,!menu&&quality<.73);surroundings(menu?Math.sin(time*.24)*.8:distance,!menu&&quality<.73)
   items.update(o,time,dt,menu,portrait)
   let root=model.hero
   const showReflection=reflect||menu
   road.roof.uniforms.wet.value=showReflection?1:0
   if(showReflection){
      actors.add(root);root.scale.y=-1;root.position.y=-root.position.y
      renderer.setRenderTarget(reflections);renderer.setClearColor(0x000000,0);renderer.render(actors,camera)
      root.scale.y=1;root.position.y=-root.position.y;scene.add(root)
      renderer.setRenderTarget(null)
   }
   renderer.setClearColor(0x24263b,1)
   renderer.render(scene,camera)
 }
 return {draw,sparks:items.sparks,resize:()=>resize()}
}
