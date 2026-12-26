import assert from 'node:assert/strict'
import {Course,arc,blocks,HANG,CROSS,GAP,speed} from './src/run.js'
import {readFileSync as read} from 'node:fs'
const dt=1/120
function runTo(c,d){
  let ticks=0;while(c.d<d&&c.lives){c.tick(dt);assert(ticks++<1e6)}
}
assert.equal(arc(0),0);assert.equal(arc(HANG),0);assert(arc(HANG/2)>1.9)
const signal=[]
const a=new Course(982,(s)=>signal.push(s))
runTo(a,142)
assert(a.d>131&&a.d<132&&a.lives===0&&signal.filter(e=>e==='hurt').length===3&&signal.at(-1)==='over')
assert.equal(signal.filter(e=>e==='over').length,1)
assert(a.coins>=0)
const b=new Course(2)
runTo(b,42);b.act(2);runTo(b,55);assert.equal(b.lives,3);assert(b.coins>=11)
runTo(b,84);b.act(-2);runTo(b,102);assert.equal(b.lives,3);assert(b.pull>9)
b.act(1);runTo(b,135);assert.equal(b.x,GAP);assert.equal(b.lives,3)
b.act(-1);b.act(-1);runTo(b,152);assert.equal(b.x,-GAP)
const c=new Course(712)
c.shield=true;runTo(c,56);assert.equal(c.lives,3);assert(!c.shield)
c.act(2);runTo(c,58);c.act(-2);runTo(c,60);assert(c.slide&&c.y===0)
console.log('PASS: lane bounds, queueing, jump, early descent, slide, magnet, guard, damage and game over')
let total=0,guard=0,best=0
for(let seed=0;seed<18;seed++){
  const bot=new Course(seed,kind=>{if(kind==='guard')guard++;assert(kind!=='break'&&kind!=='hurt','no damage on viable route')})
  let shifted=-1,trigger=-1
  while(bot.d<4500){
    const target=bot.items.find(o=>blocks.includes(o.type)&&o.d>bot.d+.13)
    const dtTo=(target.d-bot.d)/bot.v
    const row=bot.items.filter(o=>o.i===target.i&&blocks.includes(o.type))
    const good=[0,-1,1].filter(l=>!row.some(ob=>ob.l===l&&ob.type==='wall'))
    assert(good.length>0)
    if(dtTo<=1.11&&shifted!==target.i){
      const lane=good.sort((l,r)=>Math.abs(l-bot.lane)-Math.abs(r-bot.lane))[0]
      const moves=lane-bot.lane
      for(let j=0;j<Math.abs(moves);j++)bot.act(Math.sign(moves))
      shifted=target.i
    }
    if(dtTo<.41&&trigger!==target.i){
      const block=row.find(o=>o.l===bot.lane)
      if(block){assert(block.type!=='wall');bot.act(block.type==='bar'?2:-2)}
      total++;trigger=target.i
    }
    if(dtTo<.38&&dtTo>.25)assert(bot.items.length<160)
    bot.tick(dt)
    assert(bot.lives===3)
  }
  best=Math.max(best,bot.coins)
}
assert(guard>0&&best>0)
console.log('PASS: 18 routes at game speeds up to '+speed(4500).toFixed(1)+' m/s, '+total+' obstacle rows with no damage. Total 81 km.')
const src=read('dist/index.html','utf8')
assert(!src.match(/\b(?:src|href)="https?:/i))
assert(!/\/\*(CSS|LOGIC)\*\//.test(src))
assert(src.includes('data:image/webp;base64,'))
assert.equal(src.match(/<\/script>/g).length,1)
console.log('PASS: single HTML package, bundled textures, no external scripts.')

