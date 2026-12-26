import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const PI=Math.PI,V=T.Vector3, TAU=2*PI
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g
}
const store=new Map()
export function solid(c,s=22){
  if(c?.isMaterial)return c
  const id=c+'_'+s
  if(!store.has(id))store.set(id,new T.MeshPhongMaterial({color:c,shininess:s,specular:s<16?0x15151b:0x454545}))
  return store.get(id)
}
export function flat(c,opts={}){
  if(c?.isTexture)return new T.MeshBasicMaterial({map:c,...opts})
  return new T.MeshBasicMaterial({color:c,...opts})
}
export function mesh(p,geo,col,x=0,y=0,z=0){
  const a=new T.Mesh(geo,solid(col));a.position.set(x,y,z);p?.add(a);return a
}
const cube=new T.BoxGeometry(1,1,1)
export function box(p,c,x,y,z,w,h,d,r=0){
  let a=mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):cube,c,x,y,z)
  if(!r)a.scale.set(w,h,d)
  return a
}
const unitBall=new T.SphereGeometry(1,12,9)
export function ball(p,c,x,y,z,w,h,d){
  const a=mesh(p,unitBall,c,x,y,z);a.scale.set(w,h,d);return a
}
export function tube(p,c,x,y,z,r,h,r2=r,segments=12){
  return mesh(p,new T.CylinderGeometry(r,r2,h,segments),c,x,y,z)
}
export function line(p,c,from,to,r){
  const A=new V(...from),B=new V(...to),dir=B.clone().sub(A)
  let a=tube(p,c,0,0,0,r,dir.length(),r,7)
  a.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());a.position.lerpVectors(A,B,.5)
  return a
}
export function path(p,c,coords,r,n=32){
  const curve=new T.CatmullRomCurve3(coords.map(q=>new V(...q)))
  const geo=new T.TubeGeometry(curve,n,r,6,false)
  return mesh(p,geo,c)
}
export function plane(p,mat,x,y,z,w,h,rx=0,ry=0){
  let a=mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);a.rotation.set(rx,ry,0);return a
}
export function painted(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d');paint(ctx,w,h)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function grad(ctx,x,y,x2,y2,stops){
  const g=ctx.createLinearGradient(x,y,x2,y2)
  for(const [t,c] of stops)g.addColorStop(t,c)
  return g
}
export function rect(c,fill,x,y,w,h,r=0){
  c.fillStyle=fill;c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()
}
export function lettering(c,text,x,y,font,color,align='center'){
  c.font=font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y)
}
let halo
export function glow(p,color,x,y,z,size,alpha=.7){
  if(!halo)halo=painted(128,128,(ctx)=>{
    let g=ctx.createRadialGradient(64,64,0,64,64,64)
    for(let [i,s]of [[0,1],[.1,.8],[.24,.37],[.54,.11],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+s+')')
    rect(ctx,g,0,0,128,128)
  })
  const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,blending:T.AdditiveBlending,opacity:alpha,depthWrite:false,fog:false}))
  s.position.set(x,y,z);s.scale.set(size,size,size);p.add(s);return s
}
// Bake fixed pieces by material. The moving joints remain independent.
export function bake(g,colors=false){
  g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert(), batches=new Map(), remove=[]
  g.traverse(a=>{
    if(!a.isMesh||a.isInstancedMesh||Array.isArray(a.material)||a.userData.live)return
    const tint=colors&&!a.material.map&&a.material.isMeshPhongMaterial
    let key=tint?colorMat:a.material
    let geo=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,a.matrixWorld))
    if(tint){
      let n=geo.attributes.position.count,v=new Float32Array(n*3)
      for(let i=0;i<n;i++)a.material.color.toArray(v,i*3)
      geo.setAttribute('color',new T.BufferAttribute(v,3))
    }
    if(!batches.has(key))batches.set(key,[])
    batches.get(key).push(geo);remove.push(a)
  })
  for(const a of remove)a.removeFromParent()
  for(const [mat,geos]of batches){
    const geo=mergeGeometries(geos,false);mesh(g,geo,mat)
    for(const geo of geos)geo.dispose()
  }
  return g
}
const colorMat=new T.MeshPhongMaterial({vertexColors:true,specular:0x20212b,shininess:18})
export function shadow(parent,w,l,a=.6){
  const tex=painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(0,0,0,.97)');g.addColorStop(.35,'rgba(0,0,0,.68)');g.addColorStop(1,'rgba(0,0,0,0)');rect(c,g,0,0,128,128)
  })
  return plane(parent,flat(tex,{color:0x0a1122,transparent:true,opacity:a,depthWrite:false}),0,.012,0,w,l,-PI/2)
}
export function custom(pos,nor,uv,ind){
  const geometry=new T.BufferGeometry()
  for(const [key,v,k]of [['position',pos,3],['normal',nor,3],['uv',uv,2]])if(v)geometry.setAttribute(key,new T.Float32BufferAttribute(v,k))
  geometry.setIndex(ind)
  if(!nor)geometry.computeVertexNormals()
  return geometry
}
export function batches(model,num,container){
  const members=[]
  model.updateMatrixWorld(true)
  model.traverse(m=>{
    if(!m.isMesh)return
    const inst=new T.InstancedMesh(m.geometry,m.material,num)
    inst.frustumCulled=false;inst.renderOrder=container.children.length>0&&m.material.isShaderMaterial?-2:0;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    container.add(inst);members.push([inst,m.matrixWorld])
  })
  let count=0;const matrix=new T.Matrix4()
  return {
    push(transform){
      if(count>=num)return
      for(const [inst,local]of members)inst.setMatrixAt(count,matrix.multiplyMatrices(transform,local))
      count++
    },
    commit(){for(const [inst]of members){inst.count=count;inst.instanceMatrix.needsUpdate=true} count=0}
  }
}
