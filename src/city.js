import * as T from 'three'
import {group,box,mesh,flat,plane,PI,bake,painted,grad,lettering,rect,batches,line,tube,glow} from './parts.js'
import {random,clamp} from './run.js'
export function makeSky(scene,sky){
 const mat=new T.ShaderMaterial({
  uniforms:{pic:{value:sky},view:{value:new T.Vector4(1,.3,0,0)}},
  depthWrite:false,depthTest:true,
  vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`
   varying vec2 u;uniform sampler2D pic;uniform vec4 view;
   void main(){
     vec2 p=u-.5;
     p=mat2(cos(view.w),-sin(view.w),sin(view.w),cos(view.w))*p;
     float scale=1.49;
     vec2 q=vec2(.514+view.z+p.x*view.x*scale*.5628,.105+(p.y+.5-view.y)*scale);
     q.x=1.-abs(mod(q.x,2.)-1.);vec3 c=texture2D(pic,clamp(q,.001,.999)).rgb;
     c=mix(c,vec3(.94,.586,.366),.28*(1.-smoothstep(.10,.31,q.y)));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 })
 const obj=mesh(scene,new T.PlaneGeometry(2,2),mat)
 obj.frustumCulled=false;obj.renderOrder=100
 return mat.uniforms.view.value
}
function signTexture(name,sub,colors,vertical=false){
 return painted(vertical?176:768,vertical?784:324,(ctx,w,h)=>{
   rect(ctx,'#1f242f',0,0,w,h)
   rect(ctx,grad(ctx,0,h,w,0,[[0,colors[0]],[1,colors[1]]]),6,6,w-12,h-12)
   ctx.strokeStyle=colors[2];ctx.lineWidth=4;ctx.strokeRect(14,14,w-28,h-28)
   if(vertical){
     let i=0
     for(const a of name){lettering(ctx,a,w/2,105+525*(i++/(name.length-1)),'900 122px sans-serif',colors[2])}
     lettering(ctx,'◆',w/2,h-65,'800 50px sans-serif',colors[2])
   }else{
     ctx.save();ctx.globalAlpha=.3;ctx.lineWidth=12
     for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(w,0,131+i*38,0,Math.PI*2);ctx.stroke()}
     ctx.restore()
     ctx.save();ctx.transform(1,0,-.18,1,49,0)
     lettering(ctx,name,42,145,'italic 1000 130px sans-serif',colors[2],'left')
     lettering(ctx,sub,64,251,'bold 36px sans-serif',colors[2],'left')
     ctx.restore()
   }
   for(let y=0;y<h;y+=4)rect(ctx,'rgba(0,0,0,.12)',0,y,w,1)
 })
}
function railing(){
 let g=group()
 box(g,0x606971,0,-2.8,0,.46,2.36,12)
 box(g,0x2c4055,0,-.65,0,.09,.055,12)
 box(g,0x203447,0,.11,0,.16,.12,12)
 box(g,0x788995,0,-1.36,0,.24,.27,12)
 box(g,flat(0xffac65),0,-1.4,0,.262,.034,12)
 for(let i=-3;i<3;i++){
  box(g,0x354657,0,-.68,i*2,.1,1.59,.1)
  box(g,0x485865,0,-1.07,i*2+.25,.05,.46,.05)
  box(g,0x475567,0,-.27,i*2+1.2,.05,.67,.05)
 }
 return bake(g,true)
}
function mast(side){
 const g=group(),m=0x253348,light=0x737d82
 box(g,m,0,.88,0,.213,9,.257)
 box(g,light,-.105*side,1.83,0,.046,6.75,.281)
 box(g,m,-.9*side,4.8,0,2.1,.115,.145)
 line(g,m,[0,3.41,0],[-1.37*side,4.81,0],.064)
 box(g,0x35485b,-1.48*side,4.84,0,1,.155,.416)
 box(g,flat(0xffedb4),-1.48*side,4.738,0,.89,.057,.34)
 box(g,m,0,1.59,.1,.57,1.64,.36)
 for(let i=0;i<3;i++){
  const y=1.09+i*.47
  tube(g,0x061320,0,y,.3,.204,.18).rotation.x=PI/2
  tube(g,flat(i===0?0x54ffbc:0x3f4249),0,y,.4,.139,.04).rotation.x=PI/2
 }
 return bake(g,true)
}
function bridge(){
 const g=group(),iron=0x253646
 for(let s of [-1,1]){
   box(g,iron,s*9.49,3,0,.44,13,.68)
   box(g,0x754325,s*9.46,3,0,.5,13,.38)
   line(g,iron,[s*9.44,4,0],[s*6,7.25,0],.23)
   box(g,flat(0xf0924a),s*9.18,3,0,.054,4,.067)
   box(g,0x352f2b,s*9.42,7,0,.3,.4,20)
   line(g,iron,[s*9.42,7,0],[s*9.42,-2,10],.144)
   line(g,iron,[s*9.42,7,0],[s*9.42,-2,-10],.144)
 }
 for(let y of [7,8.6])box(g,iron,0,y,0,19.4,.36,.55)
 for(let i=-5;i<=4;i++)line(g,iron,[i*1.9,7.8+(i%2?-.8:.8),0],[(i+1)*1.9,7.8+(i%2?.8:-.8),0],.116)
 box(g,flat(0xffd594),0,6.78,0,3,.06,.16)
 return bake(g,true)
}
export function city(scene,atlas){
 const rng=random(973145),rand=(a,b)=>a+(b-a)*rng()
 const map=[]
 for(let k=0;k<4;k++){
   const texture=painted(624,624,(c,w,h)=>c.drawImage(atlas.image,k%2*625+3,(k>1?626:0)+3,619,619,0,0,w,h))
   texture.wrapT=texture.wrapS=T.RepeatWrapping
   map.push(texture)
 }
 const layers=[]
 const ads=[['逐风','SKYLINE   /   BAY CITY',['#ae2716','#fa6d25','#fff3ce']],['TERMINAL','07    东港站',['#15334c','#0c8195','#f5eee1']],['湾 区 快 线','HARBOUR   EXPRESS',['#102340','#304e78','#fbe9ce']],['日落放映','SUNSET   CINEMA',['#431d45','#b94223','#ffc972']],['东港商厦','',['#102531','#185563','#79f9ee']],['星河剧院','',['#532c39','#9d241d','#ffe5b7']],['云上旅店','',['#13233a','#234970','#eaf2ff']]]
 const signs=ads.map(([name,sub,col],i)=>flat(signTexture(name,sub,col,i>=4)))
 const buildings=[],trim=group()
 const towerGeometry=new T.BoxGeometry(1,1,1)
 // Identical frontages use the same draw call. Block positions move in physical space.
 const surfaces=map.map((tex,k)=>[1,2,3].map(r=>{
    const plate=tex.clone();plate.repeat.y=r;plate.needsUpdate=true
    let mat=flat(plate)
    const inst=new T.InstancedMesh(towerGeometry,mat,80)
    inst.count=0;inst.frustumCulled=false;scene.add(inst)
    return inst
 }))
 const decorModels=[0x242c39,0x756a60,0x48576b,0x93958f].map(c=>{
    let a=new T.InstancedMesh(towerGeometry,flat(c),250)
    a.count=0;a.frustumCulled=false;scene.add(a);return a
 })
 for(const side of [-1,1]){
   for(let row=0;row<3;row++){
     const span=[26,34,39][row],num=row===0?14:12,loop=num*span
     for(let i=0;i<num;i++){
       const low=i%6===2||i%6===3
       const skip=side===1&&row===0&&(i%6===1||low)
       const x=([12,35,62][row]+rand(.5,5)+(skip?15:0))*side
       const z=-i*span+rand(-1.8,1.8)
       let style=row===0?[0,3,2,0,1,0,3][(i+(side<0?5:0))%7]:rng()<.63?1:3
       let high=row===0?rand(7,19):row===1?rand(14,42):rand(28,65)
       if(low&&row===0)high*=.46
       if(i<4&&side>0)high*=.54
       let w=rand(14,22),depth=span*rand(.58,.93),h=high+22
       let inst=surfaces[style][clamp(Math.round(h/(style===1?31:23)),1,3)-1]
       const ix=inst.count++
       let color=new T.Color().setScalar(rand(.63,1.05)*(side>0?.87:1))
       const b={inst,ix,color,x:x+side*w/2,y:high-h/2,z,w,h,d:depth,loop,dec:[]}
       buildings.push(b)
       function detail(kind,xx,yy,zz,ww,hh,dd){
         let a=decorModels[kind]
         b.dec.push({a,k:a.count++,x:xx,y:yy,z:zz,w:ww,h:hh,d:dd})
       }
       detail(0,x+side*w/2,high,.0,w+.49,.32,depth+.47)
       detail(2,x+side*w*.39,high+.81,rand(-3,3),w*.37,1.8,depth*.47)
       if(row===0){
          detail(0,x+side*w/2,high-.66,.0,w+.37,.17,depth+.29)
          detail(1,x+side*w/2,high-3.71,.0,w+.22,.17,depth+.22)
          detail(0,x-.11*side,-3,depth*.42,.26,high+4.7,.27)
          detail(0,x+side*.12,high+1.02,-depth*.36,.108,5,.108)
          detail(3,x+side*1.9,high+2.01,-depth*.29,.12,5.92,.13)
          if(i%2){detail(0,x-.25*side,high-4,0,.47,.24,depth*.85)}
          if(!skip){
            const front=i%3===2
            let sign=group(scene)
            let kind=front?(i+(side>0?2:0))%4:4+((i+(side>0?1:2))%3)
            let ww=front?10.46:1.86, hh=front?4.48:8.23
            box(sign,0x142334,0,0,0,ww+.12,hh+.12,.23)
            plane(sign,signs[kind],0,0,.126,ww,hh)
            if(!front)for(let y of [-3.59,3.59])box(sign,0x26323a,side*.49,y,-.18,2.12,.138,.22)
            if(!front)sign.rotation.y=-side*.18
            sign.position.set(x+side*(front?6.7:-1.14),Math.min(high-3.1,front?5:3.08),0)
            b.sign=sign;b.sz=depth*(front?.513:.25)
          }
       }
     }
   }
 }
 const rails=batches(railing(),38,scene)
 const lights=[-1,1].map(s=>batches(mast(s),14,scene))
 const girders=batches(bridge(),12,scene)
 for(let s of [-1,1]){
   for(let j=0;j<3;j++){
     box(scene,0x151c25,s*(9.57-.58*j),4.98-j*.13,-82,.025,.03,210)
   }
   box(scene,0x1a2b38,s*14,-6.77,-79,14,.3,210)
 }
 const matrix=new T.Matrix4()
 function transform(inst,ix,x,y,z,w,h,d){
   inst.setMatrixAt(ix,matrix.makeScale(w,h,d).setPosition(x,y,z))
 }
 function update(distance,low){
   const travel=distance*1.33
   const all=[...surfaces.flat(),...decorModels]
   for(const a of all)a.count=0
   for(const b of buildings){
     let z=(travel+b.z+b.loop*2-44)%b.loop-b.loop+44
     if(z>22||z<-(low?177:247)){if(b.sign)b.sign.visible=false;continue}
     const nextIndex=b.inst.count++
     b.inst.setColorAt(nextIndex,b.color)
     transform(b.inst,nextIndex,b.x,b.y,z,b.w,b.h,b.d)
     if(z>-(low?66:120))for(let v of b.dec)transform(v.a,v.a.count++,v.x,v.y,z+v.z,v.w,v.h,v.d)
     if(b.sign){b.sign.position.z=z+b.sz;b.sign.visible=z<12&&z>-130}
   }
   for(let inst of all){inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true}
   for(let i=0;i<=(low?8:13);i++)for(let s of [-1,1])rails.push(matrix.makeTranslation(s*9.3,0,travel%12-i*12))
   rails.commit()
   for(let k=0;k<2;k++){
     for(let j=0;j<(low?6:9);j++)lights[k].push(matrix.makeTranslation((k?1:-1)*9.43,0,(travel+7)%20-j*20))
     lights[k].commit()
   }
   const near=travel%358
   for(let i=0;i<7;i++){
     let z=(near-157-i*20+358*2-13)%358-358+13
     if(z>-170)girders.push(matrix.makeTranslation(0,0,z))
   }
   girders.commit()
 }
 return update
}
