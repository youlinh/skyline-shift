import * as T from 'three'
import {group,box,mesh,tube,ball,path,line,shadow,PI,TAU,bake,custom,flat,solid,plane,painted,rect,lettering,grad} from './parts.js'
import {clamp,ease,HANG,CROSS,DODGE} from './run.js'
const orange=0xff4815, red=0xc62d0e, vermilion=0xf73c09, navy=0x142033, dark=0x081221, black=0x060e1c, pant=0x273449, cream=0xf4edd9, silver=0xc2d0d4, stripe=0xffbb52
// Irregular contour rings form tailored cloth profiles. Coordinates in metres.
function fabric(p,color,rings,rough=.02,n=32){
  const pos=[],uv=[],idx=[]
  for(let j=0;j<rings.length;j++){
    const [y,w,d,z=0,x=0,slope=0]=rings[j]
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,u=Math.sin(a),v=Math.cos(a),r=1+rough*(Math.sin(5*a+7*y)+.53*Math.cos(9*a-5*y)+.28*Math.sin(a*16+21*y))
      pos.push(x+w*u*r,y+v*slope,z+d*v*r);uv.push(i/n,j/(rings.length-1))
      if(j&&i<n){let t=(j-1)*(n+1)+i;idx.push(t,t+1,t+n+1,t+1,t+n+2,t+n+1)}
    }
  }
  const geo=custom(pos,null,uv,idx),norm=geo.attributes.normal
  for(let j=0;j<rings.length;j++){
    let i=j*(n+1),e=i+n,a=new T.Vector3().fromBufferAttribute(norm,i).add(new T.Vector3().fromBufferAttribute(norm,e)).normalize()
    norm.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(e,a.x,a.y,a.z)
  }
  return mesh(p,geo,color)
}
const seam=(p,c,q,r=.004)=>path(p,c,q,r,14)
export function makeRunner(stage){
  let hero=group(stage),pelvis=group(hero,0,.97,0),parts=[],chest=group(pelvis),body=group(chest),head=group(chest,0,.625,-.018),hood=group(head)
  const blob=shadow(stage,1.54,1.21,.84),long=shadow(stage,1.20,4.75,.55)
  long.rotation.order='YXZ';long.rotation.y=-.29
  fabric(body,navy,[[-.058,.04,.06],[-.047,.196,.147],[-.005,.2,.148],[.068,.199,.144]])
  fabric(body,orange,[[-.028,.196,.15],[.008,.209,.154],[.027,.222,.161],[.04,.213,.154],[.067,.225,.165],[.11,.208,.159],[.16,.204,.158],[.206,.215,.169],[.242,.206,.157],[.355,.232,.17],[.432,.262,.166],[.493,.243,.156],[.53,.185,.125],[.57,.115,.093],[.57,.01,.01]],.025)
  for(const s of [-1,1]){
    seam(body,red,[[.216*s,.5,.077],[.183*s,.44,.126],[.145*s,.337,.122],[.142*s,.245,.12],[.145*s,.08,.13],[.16*s,.0,.104]],.006)
    seam(body,cream,[[s*.225,.438,.1],[s*.17,.416,.135],[s*.1,.382,.166],[0,.33,.18]],.009)
    seam(body,navy,[[.195*s,.51,.089],[.171*s,.465,.125],[.187*s,.402,.128],[.204*s,.33,.09],[.205*s,.266,-.015],[.147*s,.194,-.11]],.024)
    seam(body,dark,[[.209*s,.048,.021],[.193*s,.132,.079],[.184*s,.215,.092]],.006)
    box(body,silver,s*.18,.409,.143,.045,.032,.012,.003).rotation.z=s*.28
  }
  // Utility sling, webbing, zipper and the rider's reflective wing mark.
  box(body,black,0,.215,.156,.32,.279,.107,.043)
  box(body,navy,0,.217,.191,.304,.237,.078,.034)
  box(body,0x29364b,0,.19,.218,.266,.151,.05,.025)
  box(body,black,0,.248,.244,.23,.011,.005)
  box(body,orange,.088,.219,.252,.014,.064,.008,.002).rotation.z=-.12
  box(body,cream,-.078,.103,.232,.054,.012,.008);box(body,orange,-.038,.103,.232,.02,.012,.008)
  const badge=painted(256,160,(ctx,w,h)=>{
    ctx.fillStyle='#ffeed1'
    for(let i=0;i<3;i++){
      let x=18+i*56
      ctx.beginPath();ctx.moveTo(x,38);ctx.lineTo(x+107-i*15,38);ctx.lineTo(x+43,132);ctx.lineTo(x-1,132);ctx.lineTo(x+48,61);ctx.fill()
    }
  })
  plane(body,flat(badge,{alphaTest:.5}),0,.187,.245,.151,.091)
  bake(body,true)
  ball(hood,navy,0,-.006,-.056,.123,.164,.123)
  fabric(hood,vermilion,[[-.134,.082,.082,.025],[-.122,.144,.147,.026,0,-.014],[-.102,.166,.174,.031,0,-.02],[-.085,.151,.155,.029],[-.049,.141,.164,.012],[-.014,.142,.156,0],[.051,.136,.155,-.012],[.107,.117,.128,-.022],[.141,.084,.092,-.024],[.155,.043,.052,-.027],[.161,.002,.004,-.03]],.012,38)
  for(const s of [-1,1]){
    seam(hood,red,[[s*.047,.151,-.06],[s*.075,.131,.025],[s*.096,.071,.098],[s*.099,.009,.113],[s*.09,-.05,.139],[s*.086,-.113,.184]],.0037)
    seam(hood,red,[[s*.141,-.014,-.015],[s*.135,-.063,.088],[s*.105,-.094,.149],[s*.064,-.118,.191],[0,-.12,.204]],.006)
  }
  fabric(hood,red,[[-.169,.137,.105,.01],[-.152,.17,.163,.027],[-.128,.173,.185,.033],[-.109,.157,.158,.033]],.042)
  fabric(hood,orange,[[-.195,.106,.058,.088],[-.175,.153,.126,.078],[-.146,.178,.166,.065],[-.122,.169,.157,.036]],.032)
  bake(hood,true)
  for(const s of [-1,1]){
    const arm=group(chest,s*.236,.424),upper=group(arm),fore=group(arm,0,-.307,0),sleeve=group(fore)
    fabric(upper,orange,[[-.334,.054,.061],[-.316,.092,.094],[-.276,.094,.091],[-.25,.087,.084],[-.221,.09,.088],[-.174,.088,.087],[-.131,.093,.09],[-.055,.102,.103],[.002,.094,.097],[.035,.081,.084],[.073,.051,.056],[.086,.009,.012]],.024)
    fabric(upper,navy,[[-.21,.095,.093],[-.17,.094,.093],[-.102,.101,.096]],.014)
    fabric(upper,cream,[[-.138,.097,.097],[-.118,.1,.099]],.014)
    box(upper,orange,s*.098,-.171,0,.009,.032,.048)
    fabric(sleeve,vermilion,[[-.261,.068,.069,0],[-.248,.082,.079],[-.214,.079,.078],[-.194,.087,.088],[-.145,.077,.081],[-.125,.085,.084],[-.08,.089,.089],[-.047,.09,.087],[-.024,.083,.079],[.012,.095,.091],[.054,.071,.065],[.075,.033,.043]],.034)
    fabric(sleeve,dark,[[-.304,.051,.058],[-.287,.064,.066],[-.258,.065,.069],[-.251,.071,.07]])
    ball(sleeve,navy,0,-.352,-.009,.055,.089,.065)
    box(sleeve,black,s*.023,-.354,0,.065,.116,.11,.02)
    box(sleeve,red,s*.056,-.341,0,.007,.063,.054,.003)
    ball(sleeve,dark,-s*.044,-.342,-.046,.026,.06,.029).rotation.x=.4
    for(let i=0;i<4;i++)ball(sleeve,dark,-s*.011,-.414,-.043+.027*i,.034,.033,.016)
    seam(sleeve,cream,[[0,-.062,.091],[0,-.123,.086],[0,-.196,.087],[0,-.249,.078]],.006)
    bake(upper,true);bake(sleeve,true)
    const hip=group(pelvis,s*.108,0,0),thigh=group(hip),knee=group(hip,0,-.432,0),calf=group(knee),ankle=group(knee,0,-.422,0),shoe=group(ankle)
    fabric(thigh,pant,[[-.465,.068,.081],[-.43,.082,.096],[-.412,.089,.109],[-.384,.092,.109],[-.352,.087,.103],[-.285,.097,.114],[-.233,.105,.128],[-.15,.113,.135],[-.066,.117,.144],[.002,.124,.132],[.052,.11,.117],[.08,.054,.056]],.035)
    box(thigh,navy,s*.092,-.226,.008,.055,.162,.166,.021);box(thigh,dark,s*.1,-.184,.012,.056,.062,.17,.015)
    box(thigh,orange,s*.114,-.213,.068,.012,.049,.028,.002)
    seam(thigh,0x455064,[[s*.093,-.102,.09],[s*.08,-.191,.095],[s*.061,-.29,.087],[s*.058,-.395,.079]],.004)
    fabric(calf,navy,[[-.375,.054,.066],[-.34,.078,.086,.001],[-.316,.072,.081,.007],[-.296,.085,.092,.01],[-.278,.081,.084,.016],[-.227,.078,.094,.02],[-.151,.084,.099,.024],[-.075,.094,.098,.012],[-.03,.086,.097],[.017,.095,.099],[.067,.045,.064]],.036)
    fabric(calf,black,[[-.411,.057,.065],[-.349,.069,.077]])
    fabric(calf,0xbbc4cd,[[-.297,.086,.097,.011],[-.286,.086,.095,.013]],.018)
    box(calf,0x454e60,s*.056,-.221,.093,.026,.086,.012,.003)
    // High top trainers with heel counter, outsole, laces and visible tread.
    box(shoe,dark,0,-.103,-.054,.154,.043,.33,.02)
    box(shoe,cream,0,-.077,-.055,.169,.061,.349,.026)
    box(shoe,navy,0,-.035,-.047,.157,.091,.318,.041)
    box(shoe,black,0,.011,.014,.165,.145,.179,.04)
    box(shoe,orange,0,-.014,.071,.163,.069,.08,.018)
    box(shoe,cream,0,.014,.102,.071,.039,.016,.005)
    box(shoe,navy,0,.054,.106,.036,.086,.012,.003)
    for(let i=0;i<5;i++)box(shoe,dark,0,-.126,.073-i*.06,.132,.012,.032,.003)
    for(let i=0;i<4;i++)box(shoe,cream,0,.037-i*.013,-.053-i*.028,.097,.014,.015,.006)
    for(const a of [-1,1])seam(shoe,silver,[[a*.081,-.01,.036],[a*.083,-.044,-.04],[a*.074,-.034,-.144]],.012)
    bake(thigh,true);bake(calf,true);bake(shoe,true)
    const contact=shadow(stage,.53,.71,.78);parts.push({s,arm,fore,hip,knee,ankle,contact})
  }
  const foot=new T.Vector3();const band=group(chest,-.137,.128,.205)
  box(band,orange,0,-.116,0,.031,.225,.008)
  box(band,cream,0,-.196,0,.032,.014,.009)
  const barrier=mesh(hero,new T.SphereGeometry(1,32,22),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=dot(normalize(normalMatrix*normal),normalize(-p.xyz));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float f;void main(){gl_FragColor=vec4(.13,.9,1.,.02+.79*pow(1.-abs(f),3.));}'
  }),0,.99,0);barrier.scale.set(.88,1.2,.88)
  let phase=0,slide=0,start=0
  function pose(o,time,dt,menu,fall=0){
    if(menu||o.t<.081){start=0;phase=0;slide=0}
    start=menu?0:clamp(start+dt*3.6)
    let go=ease(start),t=phase,air=o.flight>=0?clamp(Math.sin(o.flight/HANG*PI)*1.5):0
    phase=(phase+dt*(o.v*.225+9.7)*(1-air*.58)*go) % TAU
    const turn=Math.sign(o.lane*3.67-o.from)*o.lateral, bend=Math.sin((1-o.landed/.17)*PI),injured=clamp((o.hit-1.17)*2.32)
    slide+=((o.duck>0?clamp(o.duck/.115):0)-slide)*Math.min(1,dt*24)
    let idle=1-go,sw=slide,run=go*(1-sw)*(1-air),lift=Math.cos(2*t),ex=Math.sin(time*2.3),walk=idle*.7
    const height=.938+.018*lift*run-.111*air-.106*bend+.003*ex*idle-.073*idle-.033*Math.abs(turn)-.68*sw-.28*fall
    hero.position.set(o.x,o.y+.20*o.lateral*(1-air),0)
    pelvis.position.y=height;pelvis.rotation.set(0,-.13*Math.sin(t)*run-.32*idle,-turn*.22+.03*run*Math.sin(t)-.11*idle+.75*fall)
    chest.rotation.set(.15*run+.31*air-.93*sw+.17*idle+.02*ex-.34*injured-.55*fall,.29*Math.sin(t-.35)*run-.23*idle+turn*.28,-turn*.13+.04*Math.cos(t)*run)
    head.rotation.set(-.10*run+.023*ex+.52*sw-.16*air,.48*idle-.1*Math.sin(time)*idle+.13*run*Math.sin(t)+.22*turn,-.07*idle+.09*turn)
    band.rotation.set(-.65-.45*go+.38*Math.sin(time*19),0,.14*Math.cos(20*time))
    barrier.visible=o.shield
    for(const {s,arm,fore,hip,knee,ankle,contact}of parts){
      const cycle=t+(s>0?0:PI),sine=Math.sin(cycle),cos=Math.cos(cycle)
      const front=s>0,heel=Math.max(0,-cos),k=-(.28+.22*Math.max(0,cos)+1.82*Math.pow(heel,1.75))
      let a=(.38+.82*sine+.29*heel)*run+(front?1.34:.14)*air+(front?.31:.47)*idle+(front?1.31:1.67)*sw+.06*Math.abs(turn)
      let b=k*run-(front?1.15:1.92)*air-(front?.77:.87)*idle-(front?.1:.62)*sw
      hip.rotation.set(a,0,s*(.065+.1*air+(front?.24:.135)*idle+.14*sw))
      knee.rotation.x=b
      ankle.rotation.set(-(a+b)*(.93-.72*air-.32*heel)-.52*heel*run-.52*air-.04*idle,0,-s*.07+.085*idle)
      arm.rotation.set((-.36-.88*sine)*run-.3*air+(front?-.82:-.09)*idle-1.12*sw+turn*.29,0,s*(.21+.07*cos*run+1.08*air+(front?.21:.53)*idle+.32*sw+.62*Math.abs(turn)+.47*injured))
      fore.rotation.set((1.15-.23*sine)*run+.33*air+(front?.85:.69)*idle+.7*sw,0,s*(-.25-.1*run))
      ankle.getWorldPosition(foot)
      contact.position.set(foot.x,.028,foot.z-.042)
      contact.material.opacity=.83*clamp(1-(foot.y-.12)*2.5)
    }
    blob.position.set(o.x,.024,0);long.position.set(o.x-.29,.021,1.15)
    blob.material.opacity=.54-clamp(hero.position.y/2)*.64;long.material.opacity=.56-o.y*.13
  }
  return {hero,pose}
}
