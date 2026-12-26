export const GAP=3.67, HANG=.82, DODGE=.76, CROSS=.29
export const clamp=(a,l=0,h=1)=>Math.max(l,Math.min(a,h))
export const ease=t=>t*t*(3-2*t)
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function speed(distance){return 13+15*(1-Math.exp(-distance/920))}
export function arc(time){let u=clamp(time/HANG); return 7.85*u*(1-u)}
export const blocks=['bar','gate','wall']
export class Course{
  constructor(seed=794,signal=()=>{}){
    this.rnd=random(seed)
    this.signal=signal
    this.d=0;this.t=0;this.v=13;this.x=0;this.lane=0;this.from=0;this.cross=CROSS;this.y=0
    this.flight=-1;this.duck=0;this.hit=0;this.shake=0;this.landed=0;this.pull=0;this.shield=false;this.flash=0
    this.coins=0;this.lives=3;this.items=[];this.count=0;this.last=0;this.route=0;this.next=48
    this.pending=0;this.buffer=0;this.bonus=0;this.passed=0
    this.fill()
  }
  add(type,d,l,h=0,extra={}){
    this.items.push({type,d,l,h,gone:false,passed:false,x:l*GAP,...extra})
  }
  fill(){
    while(this.next<this.d+180){
      const d=this.next,i=this.count++,rnd=this.rnd,v=speed(d),old=this.route
      let route=clamp(old+Math.floor(rnd()*3)-1,-1,1)
      let kinds=[null,null,null]
      if(i===0){route=0;kinds=[null,'bar',null]}
      else if(i===1){route=0;kinds=[null,'gate',null]}
      else if(i===2){route=1;kinds=['bar','wall',null]}
      else if(i===3){route=0;kinds=['wall',null,'bar']}
      else if(i===4){route=-1;kinds=['gate','wall','wall']}
      else{
        const choice=rnd()
        if(choice<.25){kinds=['bar','bar','bar'];route=old}
        else if(choice<.43){kinds=['gate','gate','gate'];route=old}
        else if(choice<.64){
          if(route===old) route=old===0?(rnd()<.5?-1:1):0
          kinds=['wall','wall','wall'];kinds[route+1]=null
        }else{
          for(let n=0;n<3;n++){
            const a=rnd()
            kinds[n]=n===route+1?(a<.25?'bar':a<.49?'gate':null):a<.42?'wall':a<.73?'bar':'gate'
          }
        }
      }
      let center=kinds[route+1]
      for(let l=-1;l<=1;l++)if(kinds[l+1])this.add(kinds[l+1],d,l,0,{i})
      const gap=d-this.last
      const start=this.last+Math.max(8.2,gap*.30), jump=center==='bar'
      let end=d-(jump?v*.5:5)
      const step=clamp(v*.164,2.65,4.25), count=Math.max(0,Math.floor((end-start)/step)+1)
      for(let k=0;k<count;k++)this.add('coin',end-(count-k-1)*step,route,.94)
      if(jump){
        for(let k=-2;k<=2;k++)this.add('coin',d+k*v*.164,route,arc(HANG*.5+k*.164)+.78)
      }else if(center==='gate'){
        for(let k=-1;k<=1;k++)this.add('coin',d+k*2.4,route,.48)
      }else this.add('coin',d,route,.98)
      if(i%5===2)this.add(((i-2)/5)%2===0?'magnet':'guard',this.last+gap*.22,old,1.08)
      this.last=d;this.route=route
      this.next+=i<3?42:Math.max(31,(2.05-Math.min(.57,d*.00024)+rnd()*.32)*v)
    }
  }
  move(step){
    const next=clamp(this.lane+step,-1,1)
    if(next===this.lane)return
    if(this.cross<CROSS&&Math.sign(this.lane*GAP-this.from)===step){this.pending=step;return}
    this.pending=0;this.from=this.x;this.cross=0;this.lane=next
    this.signal('shift')
  }
  act(dir){
    if(this.lives<=0)return
    if(Math.abs(dir)===1){this.move(dir);return}
    if(dir===2){
      if(this.flight>=0){if(this.flight>HANG-.15)this.buffer=.18;return}
      this.duck=0;this.flight=0;this.landed=0;this.signal('jump')
    }else if(dir===-2){
      if(this.flight>=0){this.flight=-1;this.landed=.18}
      this.buffer=0;this.duck=DODGE;this.signal('slide')
    }
  }
  get slide(){return this.duck>0}
  get lateral(){return Math.sin(Math.PI*this.cross/CROSS)}
  tick(dt){
    if(!this.lives)return
    this.t+=dt;this.v=speed(this.d);this.d+=this.v*dt
    for(let key of ['hit','shake','flash','pull','landed','buffer','duck'])this[key]=Math.max(0,this[key]-dt)
    if(this.flight>=0){
      this.flight+=dt;this.y=arc(this.flight)
      if(this.flight>=HANG){
        this.flight=-1;this.landed=.17;this.signal('land')
        if(this.buffer){this.buffer=0;this.act(2)}
      }
    }else this.y=Math.max(0,this.y-dt*21)
    this.cross=Math.min(this.cross+dt,CROSS)
    this.x=this.from+(this.lane*GAP-this.from)*ease(this.cross/CROSS)
    if(this.cross===CROSS&&this.pending){let k=this.pending;this.pending=0;this.move(k)}
    this.fill()
    for(const obj of this.items){
      if(obj.gone||obj.passed)continue
      const ahead=obj.d-this.d, gap=Math.abs(this.x-obj.x)
      if(ahead>12)continue
      if(!blocks.includes(obj.type)){
        const coin=obj.type==='coin'
        if(this.pull>0&&coin&&ahead>0&&ahead<10)obj.attract=true
        const center=this.y+(this.slide?.48:1)
        if(ahead<.8&&ahead>-.95&&(obj.attract||(gap<1.54&&Math.abs(center-obj.h)<(coin?1.02:1.9)))){
          obj.gone=true
          if(coin){this.coins++;this.flash=.14}
          else if(obj.type==='magnet')this.pull=10
          else this.shield=true
          this.signal(obj.type,obj)
        }
        continue
      }
      if(ahead < -.42){obj.passed=true;continue}
      if(ahead>.47||gap>1.52)continue
      const safe=(obj.type==='bar'&&this.y>=.84)||(obj.type==='gate'&&this.slide&&this.y<.23)
      if(safe||this.hit>0){
        if(!obj.cleared&&ahead<0&&safe){this.passed++;this.signal('clear',obj);obj.cleared=true}
        continue
      }
      obj.gone=true
      this.shake=.38;this.hit=1.6
      if(this.shield){this.shield=false;this.signal('break',obj)}
      else{
        this.lives--;let lost=Math.min(this.coins,5);this.coins-=lost
        this.signal('hurt',{...obj,lost})
        if(!this.lives){this.signal('over');break}
      }
    }
    if(this.items.length&&this.items[0].d<this.d-24)this.items=this.items.filter(o=>o.d>this.d-9)
  }
}
