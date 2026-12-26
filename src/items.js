import * as T from 'three'
import {group,box,mesh,flat,plane,PI,TAU,bake,painted,grad,lettering,rect,batches,tube,ball,line,glow,shadow,solid} from './parts.js'
import {clamp,blocks,GAP} from './run.js'
function faceGraphic(kind){
 return flat(painted(768,172,(c,w,h)=>{
   rect(c,'#212835',0,0,w,h)
   c.fillStyle=kind==='bar'?'#ffb714':kind==='gate'?'#ffe7cc':'#fe4a21'
   for(let i=-1;i<12;i++){
     let x=i*94
     c.beginPath();c.moveTo(x,0);c.lineTo(x+49,0);c.lineTo(x-31,h);c.lineTo(x-80,h);c.fill()
   }
   rect(c,'rgba(255,235,200,.65)',0,0,w,6);rect(c,'rgba(18,23,30,.45)',0,h-10,w,10)
   let col=kind==='bar'?'#efa016':kind==='gate'?'#ed4418':'#ca1921'
   rect(c,'#202632',w/2-119,0,238,h);rect(c,col,w/2-109,5,218,h-10,17)
   c.lineWidth=23;c.strokeStyle='white';c.lineJoin='round'
   c.beginPath()
   if(kind==='wall'){c.moveTo(326,28);c.lineTo(442,144);c.moveTo(442,28);c.lineTo(326,144)}
   else for(let y of [0,48]){
     let down=kind==='gate'
     c.moveTo(308,down?26+y:77+y);c.lineTo(384,down?76+y:25+y);c.lineTo(460,down?26+y:77+y)
   }
   c.stroke()
   if(kind==='bar'){
     for(let v of [132,w-132]){
       rect(c,'#182033',v-58,27,116,118,13)
       c.strokeStyle='#ffda60';c.lineWidth=18
       c.beginPath();c.moveTo(v-42,102);c.lineTo(v,63);c.lineTo(v+42,102);c.stroke()
     }
   }
   for(let x of [23,w-23])for(let y of [23,h-23]){rect(c,'#131925',x-11,y-11,22,22,10);rect(c,'#b8aea0',x-7,y-8,14,14,7)}
 }))
}
function makeBlock(kind){
 const g=group(),black=0x142538,shell=0x465461,lamp=flat(kind==='bar'?0xffeb75:0xff4528)
 const y=kind==='bar'?.63:kind==='gate'?1.48:1.26
 for(let s of [-1,1]){
   box(g,black,s*1.185,.092,0,.41,.16,.71)
   box(g,shell,s*1.185,y/2,0,.179,y,.23)
   box(g,black,s*1.185,y*.58,0,.193,.135,.252)
   tube(g,black,s*1.214,y+.31,0,.103,.104)
   tube(g,lamp,s*1.214,y+.401,0,.089,.147)
 }
 if(kind==='wall'){
   box(g,0x2b3b4b,0,1.258,-.09,2.76,2.5,.78,.071)
   for(let i=0;i<9;i++)box(g,shell,-1.17+i*.294,1.25,.303,.12,2.46,.043)
   for(let i of [-1,1]){
     box(g,black,0,1.24+i*1.0,.309,2.78,.33,.12)
     box(g,lamp,0,1.24+i*1.0,.381,2.46,.104,.03)
     box(g,flat(0xff401d),0,1.24,.457,.139,1.66,.06).rotation.z=i*PI*.25
   }
   const f=faceGraphic(kind)
   plane(g,f,0,2.23,.391,2.67,.47)
 }else{
   box(g,black,0,y,0,2.82,.58,.27,.036)
   plane(g,faceGraphic(kind),0,y,.141,2.768,.556)
   if(kind==='bar')box(g,0xf5a727,0,.219,0,2.49,.083,.133)
   else{
     box(g,shell,0,y+.44,0,2.7,.4,.19)
     box(g,lamp,0,y-.314,0,2.58,.071,.13)
     for(let i=-1;i<=1;i++)box(g,black,i*.768,y+.413,.084,.59,.177,.07)
   }
 }
 const sh=shadow(g,4.9,1.65,.84)
 return bake(g,true)
}
function coinModel(){
 let model=group(),gold=solid(0xff9813,70),bright=flat(0xffea91)
 const mat=flat(painted(256,256,(c,w,h)=>{
   rect(c,grad(c,37,0,180,256,[[0,'#ffea60'],[.44,'#ffbd04'],[.6,'#ffab00'],[1,'#ffdc33']]),0,0,w,h)
   c.strokeStyle='#d88401';c.lineWidth=11;c.beginPath();c.arc(128,128,99,0,TAU);c.stroke()
   c.strokeStyle='#ffffa0';c.lineWidth=6;c.beginPath();c.arc(128,128,103,PI*.76,PI*1.78);c.stroke()
   c.beginPath();c.moveTo(142,46);c.lineTo(72,138);c.lineTo(117,138);c.lineTo(101,210);c.lineTo(190,107);c.lineTo(142,107);c.lineTo(164,46);c.closePath()
   c.fillStyle='#fff9ad';c.lineWidth=9;c.strokeStyle='#d27a04';c.stroke();c.fill()
 }))
 tube(model,gold,0,0,0,.313,.096,.313,28).rotation.x=PI/2
 for(const s of [-1,1]){
   const f=mesh(model,new T.CircleGeometry(.304,28),mat,0,0,s*.05)
   if(s<0)f.rotation.y=PI
   mesh(model,new T.TorusGeometry(.306,.014,4,22),bright,0,0,s*.043)
 }
 return bake(model)
}
function ability(kind){
 const model=group(),mat=flat(kind==='guard'?0x4deeff:0xff569d)
 mesh(model,new T.TorusGeometry(.461,.043,8,32),mat)
 tube(model,0x192532,0,0,0,.449,.14,.45,32).rotation.x=PI/2
 if(kind==='guard'){
   const shape=new T.Shape()
   shape.moveTo(0,.31);shape.lineTo(.254,.19);shape.lineTo(.227,-.11);shape.lineTo(0,-.309);shape.lineTo(-.227,-.11);shape.lineTo(-.254,.19);shape.lineTo(0,.31)
   mesh(model,new T.ShapeGeometry(shape),mat,0,0,.11)
   box(model,flat(0xe3fcff),0,.006,.13,.076,.32,.03);box(model,flat(0xe3fcff),0,.03,.13,.29,.072,.03)
 }else{
   mesh(model,new T.TorusGeometry(.201,.072,8,24,PI),mat,0,-.062,.147).rotation.z=PI
   for(let s of [-1,1]){
     box(model,mat,.197*s,.035,.136,.147,.211,.087)
     box(model,flat(0xfff5e4),.197*s,.204,.13,.147,.104,.088)
   }
 }
 return bake(model,true)
}
export function pickups(scene){
 let batch={}
 for(const k of blocks)batch[k]=batches(makeBlock(k),18,scene)
 for(const k of ['magnet','guard'])batch[k]=batches(ability(k),5,scene)
 batch.coin=batches(coinModel(),82,scene)
 const glints=Array.from({length:34},()=>glow(scene,0xffb324,0,0,0,1.54,.45))
 const matrix=new T.Matrix4(),zz=new T.Matrix4(),events=[]
 const pop=new T.InstancedMesh(new T.OctahedronGeometry(.045,0),flat(0xffdb5e),160);pop.frustumCulled=false;scene.add(pop)
 function sparks(x,y,z,number,color=0xffdf52){
   for(let i=0;i<number;i++){
     const duration=.17+Math.random()*.32
     events.push({x,y,z,vx:Math.random()*6-3,vy:Math.random()*6,vz:Math.random()*5-1,t:0,color:new T.Color(i%3?color:0xfff9c5),duration})
   }
 }
 function update(o,t,dt,menu,portrait){
   let n=0
   function single(kind,x,y,z){
     if(z<-98||z>5.8)return
     if(kind==='coin'||kind==='magnet'||kind==='guard'){
       if(z>1.32)return
       const phase=t*3.6-z*.091+x
       matrix.makeRotationY(kind==='coin'?Math.sin(phase)*1.11:Math.sin(phase)*.37)
       matrix.multiply(zz.makeRotationZ(.092*Math.sin(2*phase)));if(z>.87){const q=1-clamp((z-.87)/.45);matrix.multiply(zz.makeScale(q,q,q))}
       const b=y+.052*Math.sin(phase*1.21)
       matrix.setPosition(x,b,z)
       if(z>-47&&n<glints.length){
         let g=glints[n++];g.visible=true;g.position.set(x,b,z+.079)
         const k=kind==='coin'?1.46:2.38;g.scale.setScalar(k)
         g.material.color.setHex(kind==='coin'?0xffb22c:kind==='guard'?0x44edff:0xff5890)
         g.material.opacity=.45+.17*Math.sin(phase*2)
       }
     }else {
       if(z>.72&&Math.abs(x-o.x)<1.8){
         const r=1-clamp((z-.72)/1.19)
         if(r===0)return
         matrix.makeScale(1,r,1);matrix.setPosition(x,y,z)
       }else matrix.makeTranslation(x,y,z)
     }
     batch[kind].push(matrix)
   }
   if(menu){
     for(let i=0;i<9;i++)single('coin',portrait?-GAP:i<5?0:GAP,.88,-(portrait?9.1:6.9)-i*3.07)
     if(!portrait)single('bar',-GAP,0,-28);single('bar',0,0,-23);single('gate',GAP,0,-43)
   }else for(const ob of o.items){
     if(ob.gone)continue
     let z=o.d-ob.d,x=ob.x,y=ob.h
     if(ob.attract){let k=clamp(1+z/9);x+=(o.x-x)*k;y+=(o.y+1-y)*k+.55*Math.sin(PI*k)}
     single(ob.type,x,y,z)
   }
   for(;n<glints.length;n++)glints[n].visible=false
   for(let b of Object.values(batch))b.commit()
   pop.count=0
   for(let j=events.length-1;j>=0;j--){
     const p=events[j],a=p.t+=dt
     if(a>p.duration||menu){events.splice(j,1);continue}
     if(pop.count>=160)break
     let s=(1-a/p.duration)*1.2
     matrix.makeScale(s,s*1.7,s);matrix.setPosition(p.x+a*p.vx,p.y+a*(p.vy-9*a),p.z+a*(p.vz+2))
     pop.setMatrixAt(pop.count,matrix);pop.setColorAt(pop.count++,p.color)
   }
   pop.instanceMatrix.needsUpdate=true;if(pop.instanceColor)pop.instanceColor.needsUpdate=true
 }
 return {sparks,update}
}
