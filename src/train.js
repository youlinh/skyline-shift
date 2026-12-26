import * as T from 'three'
import {group,mesh,flat,plane,box,line,tube,PI,bake,custom,painted,grad,lettering,rect,batches,glow} from './parts.js'
import {GAP,clamp,random} from './run.js'
const L=20.8
function carPaint(stripe){
  return painted(2048,336,(c,w,h)=>{
    rect(c,grad(c,0,0,0,h,[[0,'#586474'],[.07,'#d9d4c6'],[.1,'#fff3db'],[.2,'#94a2ae'],[.63,'#7c8998'],[.65,'#bac7cd'],[.9,'#798a99'],[1,'#313b47']]),0,0,w,h)
    rect(c,'#101d2f',0,42,w,152)
    rect(c,stripe,0,194,w,34);rect(c,'#eee4cd',0,202,w,3)
    for(let i=0;i<6;i++)rect(c,'#313f4f',0,270+i*8,w,2)
    const pane=(x,y,ww,hh,door)=>{
      rect(c,'#080f16',x-4,y-5,ww+8,hh+10,13)
      rect(c,grad(c,0,y,0,y+hh,[[0,'#f8bc68'],[.1,'#ffdfaf'],[.21,'#797163'],[.54,'#3d4248'],[1,'#171e29']]),x,y,ww,hh,10)
      rect(c,'#fff1c7',x+9,y+6,ww-18,5)
      for(let j=0;j<ww-31;j+=35){
        rect(c,'#15303d',x+7+j,y+29,24,39,4)
        rect(c,'#536272',x+7+j,y+29,24,12,4)
        if(!door&&j%2===0){rect(c,'#141f2a',x+10+j,y+42,16,18,6);rect(c,'#202833',x+j,y+60,33,46,10)}
      }
      rect(c,'rgba(93,154,175,.32)',x,y,ww,hh,10)
      rect(c,'#96866e',x+ww/2-2,y,3,hh)
      c.fillStyle='rgba(210,230,255,.14)';c.beginPath();c.moveTo(x+ww*.45,y);c.lineTo(x+ww*.72,y);c.lineTo(x+ww*.34,y+hh);c.lineTo(x+ww*.10,y+hh);c.fill()
    }
    for(let i=0;i<4;i++){
      let b=i*512
      for(let j=0;j<2;j++){
        let x=b+60+j*92
        rect(c,'#233342',x-3,27,98,295,3);rect(c,'#9aa7ac',x,30,88,287)
        rect(c,stripe,x,195,88,33);pane(x+13,61,62,111,true)
      }
      pane(b+281,56,201,120,false)
      lettering(c,'S  /  07   ◆',b+329,249,'bold 16px sans-serif','#192b3d')
      rect(c,'#fff2c4',b+74,14,153,4)
    }
    for(let i=0;i<35;i++)rect(c,'#6c7682',i*60,4,35,4)
  })
}
function roofMat(sky,mirror){
 const rand=random(1845),grain=new Uint8Array(128*128)
 for(let i=0;i<grain.length;i++)grain[i]=rand()*256
 const speckle=new T.DataTexture(grain,128,128,T.RedFormat)
 speckle.minFilter=T.LinearMipmapLinearFilter;speckle.magFilter=T.LinearFilter;speckle.generateMipmaps=true
 speckle.wrapS=speckle.wrapT=T.RepeatWrapping;speckle.needsUpdate=true
 const uniforms={grain:{value:speckle},sky:{value:sky},mirrorMap:{value:mirror},player:{value:new T.Vector3()},offset:{value:0},wet:{value:1},size:{value:new T.Vector2(1,1)}}
 const material=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec3 W;
 varying vec2 U;
 void main(){
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   #endif
   W=(modelMatrix*p).xyz;U=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`,fragmentShader:`
 uniform sampler2D sky,grain;
 uniform sampler2D mirrorMap;
 uniform vec3 player;
 uniform float offset,wet;
 uniform vec2 size;
 varying vec3 W;
 varying vec2 U;
 float noise(vec2 p){return texture2D(grain,p/128.).r;}
 float groove(float v,float w){return 1.-smoothstep(0.,w+fwidth(v),abs(v));}
 void main(){
   vec3 eye=normalize(cameraPosition-W);
   float lane=(U.x-.5)*2.84,L=U.y*20.8;
   vec2 uv=vec2(lane,L),f=uv*vec2(3.3,2.1);
   float water=noise(f)*.29+noise(uv*vec2(6.,7.))*.19+noise(uv*vec2(12.,16.))*.09;
   float fine=noise(uv*vec2(81.,55.));
   float puddle=smoothstep(.23,.35,water);
   float rib=fract(lane*3.5+.5)-.5;
   float fade=1.-smoothstep(.018,.13,fwidth(lane));
   float lum=.5+fade*(-groove(rib-.031,.053)*.37+groove(rib+.034,.028)*.31+groove(rib+.076,.034)*.095);
   lum*=1.-.48*groove(abs(lane)-1.36,.025);
   lum*=1.-.19*groove(fract(L/5.2+.5)-.5,.0007);
   lum+=.067*(fine-.5)+.072*(noise(uv*vec2(38.,.2))-.5);
   float w=(fine-.5)*.012+water*.058;
   vec3 ref=texture2D(sky,vec2(clamp(.5-eye.x*.56+w-.01,.0,1.),clamp(.225+eye.y*.85+w,.03,.92))).rgb;
   float spec=exp(-abs(eye.x+.12+w*1.8-.03)*(32.-puddle*14.))*.66;
   float fren=pow(1.-eye.y,3.);
   vec3 blue=vec3(.172,.214,.293)*(.56+lum*.81);
   vec3 c=blue+ref*(.185+.132*puddle+.28*fren)+vec3(1.,.62,.275)*spec;
   c*=.96+.085*cos(uv.x*22.);
   c+=vec3(.27,.24,.18)*smoothstep(1.17,1.32,abs(lane));
   c*=clamp(.47+lum*1.06,.41,1.54);
   float shade=smoothstep(.38,.61,noise(vec2(.035*(W.z-offset)+W.x*.023,3.12)));
   c*=.68+.38*shade;
   float band=abs(fract((W.z-offset+W.x*.44)/20.+.31)-.5);
   c*=1.-.23*(1.-smoothstep(.008,.021,band));
   c*=1.-.32*groove(abs(L-10.4)-10.28,.28);
   c+=vec3(.32,.235,.146)*groove(abs(lane)-1.31,.009);
   if(wet>.5&&abs(W.x-player.x)<1.6&&W.z>-.55){
     vec2 tuv=gl_FragCoord.xy/size+vec2((fine-.5)*.004+(.28-water)*.018,(water-.27)*.029);
     vec4 pl=texture2D(mirrorMap,tuv);
     float strength=.52*(.66+puddle*.34)/(1.+abs(W.z)*.38);
     c=mix(c,pl.rgb,pl.a*strength);
   }
   float haze=1.-exp(-pow(max(0.,-W.z)*.01,1.6));
   c=mix(c,vec3(.807,.469,.287),haze);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`})
 return material
}
function tubeShell(length){
  const p=[],n=[],uv=[],idx=[]
  const points=[[-1.64,-3.14,-1,0],[-1.64,-.33,-1,0]]
  for(let s of [-1,1])for(let i=0;i<=8;i++){
    const a=(s<0?8-i:i)*PI/16
    points.push([s*(1.4+.24*Math.sin(a)),-.24+.24*Math.cos(a),s*Math.sin(a),Math.cos(a)])
  }
  points.push([1.64,-.33,1,0],[1.64,-3.14,1,0])
  for(let i=0;i<points.length;i++){
    const [x,y,nx,ny]=points[i]
    p.push(x,y,-length/2,x,y,length/2);n.push(nx,ny,0,nx,ny,0);uv.push(0,1+y/3.15,1,1+y/3.15)
    if(i>0&&i!==11){let j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1)}
  }
  return custom(p,n,uv,idx)
}
function car(sky,roof,paint,bodyGeo){
  const g=group()
  const steel=0x9aa5af,black=0x142436,iron=0x354559,edge=flat(0xfbe0b0)
  mesh(g,bodyGeo,flat(paint,{side:T.DoubleSide}))
  plane(g,roof,0,0,0,2.84,L-.18,-PI/2)
  for(const s of [-1,1]){
    box(g,steel,s*1.43,-.036,0,.074,.095,L-.18)
    box(g,iron,s*1.49,-.031,0,.062,.049,L-.16)
    box(g,black,s*1.16,-1.82,0,.26,2.77,L-.16)
    box(g,black,s*1.05,-3.23,0,.28,.34,L-.29)
    for(const z of [-7.26,-2.47,2.47,7.26]){
      box(g,iron,s*1.44,.018,z,.177,.032,.6)
      box(g,edge,s*1.45,.036,z,.044,.008,.42)
    }
  }
  for(let s of [-1,1]){
    box(g,black,0,-1.54,s*(L/2-.15),3.19,3,.22)
    box(g,iron,0,-.024,s*(L/2-.16),2.97,.064,.17)
    box(g,0x9ea5ad,0,-.014,s*(L/2-.32),2.89,.039,.11)
  }
  box(g,0x0d131c,0,-1.535,L/2,3.03,2.88,.26)
  return bake(g,true)
}
function trainHead(){
 const g=group()
 box(g,0xc4cdd2,0,-1.56,0,3.24,3.07,1.55,.29)
 box(g,0x111c28,0,-1.32,.58,3.07,2.31,.53,.22)
 box(g,0x385069,0,-1.18,.815,2.78,1.26,.11,.12)
 box(g,0xff6c21,0,-2.02,.852,2.98,.12,.03)
 box(g,0x08121d,0,-1.18,.875,.076,1.39,.045)
 box(g,0x0e1725,0,-2.82,.712,2,.34,.17)
 const map=painted(300,48,(c,w,h)=>{rect(c,'#172031',0,0,w,h);lettering(c,'07   东港快线',150,25,'900 38px sans-serif','#ffae3e')})
 plane(g,flat(map),0,-.386,.855,1.89,.3)
 for(let s of [-1,1]){
   box(g,flat(0xffeed6),s*1.16,-2.27,.863,.47,.143,.024)
   glow(g,0xffd18a,s*1.16,-2.28,.931,1.75,1)
 }
 return bake(g,true)
}
export function trains(scene,sky,mirror){
  const roof=roofMat(sky,mirror),geom=tubeShell(L-.19)
  const models=['#ea5825','#13a5be','#e47d24'].map(c=>batches(car(sky,roof,carPaint(c),geom),31,scene))
  const headA=trainHead(),headB=headA.clone();scene.add(headA,headB)
  const m=new T.Matrix4()
  const rail=group()
  for(const s of [-1,1]){
    box(rail,0x8d9caa,s*.88,-3.57,0,.14,.2,12)
    box(rail,flat(0xffc685),s*.88,-3.458,0,.055,.015,12)
    box(rail,0x253445,s*1.76,-3.74,0,.17,.35,12)
  }
  for(let i=0;i<16;i++)box(rail,0x374458,0,-3.74,(i-7.5)*.75,2.85,.18,.23)
  const rails=batches(bake(rail,true),95,scene)
  box(scene,0x172332,0,-4,-74,24,.46,208)
  function update(d,low){
    for(let i=-2;i<=2;i++){
      const base=i*GAP
      if(Math.abs(i)===2){
        const z=(d*1.64+(i<0?74:128))%286-143
        const head=i<0?headA:headB
        head.position.set(base,0,z)
        for(let j=0;j<5;j++){
          let b=z-.56-L*(.5+j)
          if(b> -160&&b<25)models[2].push(m.makeTranslation(base,0,b))
        }
      }else{
        const dz=(d*(i===0?1:i<0?.79:1.23)+i*6.1)%L
        for(let j=-1;j<=(low?6:8);j++){
          let z=dz-j*L
          if(z>18)continue
          models[i===0?0:1].push(m.makeTranslation(base,0,z))
        }
      }
      for(let j=0;j<(low?5:10);j++)rails.push(m.makeTranslation(base,0,d*1.33%12-j*12))
    }
    models.forEach(m=>m.commit());rails.commit()
    roof.uniforms.offset.value=d*1.33
  }
  return {roof,update}
}
