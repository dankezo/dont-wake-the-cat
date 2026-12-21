import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter,once} from 'node:events'
import {initial,step,levelLimit,synthetic} from './public/engine.js'
import {createGame} from './server.mjs'
import {pair} from './pair.mjs'
import {readFile} from 'node:fs/promises'
function simulate(fast,hz){
  const s=initial(),events=[]
  for(let i=0;i<120*hz;i++){
    const e=step(s,synthetic(i/hz,fast),1/hz)
    if(e) events.push(e)
  }
  return {s,events}
}
for(const hz of [20,60,120]){
  test('five fish win once at '+hz+' Hz',()=>{
    const {s,events}=simulate(false,hz)
    assert.deepEqual(events,Array(5).fill('fish'))
    assert.equal(s.result,'won')
    assert.equal(s.strikes,0)
  })
  test('three strikes lose once at '+hz+' Hz',()=>{
    const {s,events}=simulate(true,hz)
    assert.deepEqual(events,Array(3).fill('wake'))
    assert.equal(s.result,'lost')
    assert.equal(s.fish,0)
  })
}
test('inclusive level boundaries, independent pulse and breath triggers',()=>{
  for(let i=0;i<5;i++){
    const s={...initial(),fish:i}
    const b=17-i
    assert.equal(levelLimit(s),b)
    step(s,{b,p:92},.1);assert.equal(s.state,'quiet')
    step(s,{b,p:93},.1);assert.equal(s.state,'danger')
    step(s,{b:b+.1,p:62},.1);assert.equal(s.state,'danger')
    step(s,{b,p:68},1);assert.equal(s.stir,0)
  }
})
test('missing or invalid signals cannot score',()=>{
  const s=initial()
  for(const input of [null,{}, {b:12}, {p:66}, {b:0,p:65},{b:11,p:NaN},{b:Infinity,p:70}]){
    step(s,input,30)
    assert.deepEqual(s,initial())
  }
})
test('SDK split updates expire, invalid framing clears both values',()=>{
  const join=pair(),breath={breathing:{rate:[{value:14}]}},pulse={cardio:{pulseRate:[{value:73}]}}
  assert.equal(join(breath,0),undefined)
  assert.deepEqual(join(pulse,1500),{b:14,p:73,life:3000})
  assert.equal(join(pulse,4501),undefined)
  join(null)
  assert.equal(join(breath,5100),undefined)
  assert.equal(join(pulse,5200).life,4400)
})
async function setup(t,configured=true,timeout=3000){
  const child=new EventEmitter()
  child.connected=true
  let starts=0
  child.send=()=>{child.connected=false;child.emit('exit')}
  const server=createGame({configured,launch:()=>{starts++;return child},timeout}).listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  const url='http://127.0.0.1:'+server.address().port
  const get=path=>fetch(url+path)
  const consent={'x-cat-consent':'camera',origin:url}
  const post=(headers=consent,signal)=>fetch(url+'/api/live',{method:'POST',headers,signal})
  return {get,post,child,starts:()=>starts}
}
test('missing key still serves the entire simulation, no camera',async t=>{
  const {get,post,starts}=await setup(t,false)
  for(const path of ['/','/app.js','/engine.js','/style.css','/art.js'])assert.equal((await get(path)).status,200)
  assert.deepEqual(await (await post()).json(),{error:'key'})
  assert.equal(starts(),0)
})
test('no secret files, foreign origins or unconsented camera access',async t=>{
  const {get,post,starts}=await setup(t)
  for(const path of ['/.env','/server.mjs','/sensor.mjs','/api/live','/../.git/config']) assert.equal((await get(path)).status,404)
  for(const h of [{},{origin:'https://example.org','x-cat-consent':'camera'}])assert.equal((await post(h)).status,403)
  assert.equal(starts(),0)
  assert.deepEqual(await (await get('/api/status')).json(),{configured:true,busy:false})
})
test('configured camera route using a test double, one owner, releases on abort',async t=>{
  const {post,child,starts}=await setup(t)
  const ctrl=new AbortController()
  const res=await post(undefined,ctrl.signal)
  assert.equal(res.status,200)
  assert.equal((await post()).status,409)
  assert.equal(starts(),1)
  child.emit('message',{b:17,p:90,life:4000})
  const {value}=await res.body.getReader().read()
  assert.equal(JSON.parse(new TextDecoder().decode(value)).b,17)
  const end=once(child,'exit')
  ctrl.abort();await end
})
for(const code of [2,5,7,13]){
  test('injected SDK error '+code+' exposes code only and closes stream',async t=>{
    const {post,child}=await setup(t)
    const res=await post()
    child.emit('message',{error:code,details:'sensitive canary'})
    assert.deepEqual(await res.json(),{error:code})
  })
}
test('native worker exit reports camera loss',async t=>{
  const {post,child}=await setup(t)
  const res=await post()
  child.emit('exit')
  assert.deepEqual(await res.json(),{error:7})
})
test('no readings watchdog stops the session',async t=>{
  const {post}=await setup(t,true,60)
  assert.deepEqual(await (await post()).json(),{error:'timeout'})
})
test('no raw sensor logs, telemetry disabled and native output suppressed',async()=>{
  const src=await readFile('sensor.mjs','utf8')
  assert.doesNotMatch(src,/console\.|stdout|stderr/)
  assert.match(src,/enableTelemetry:false/)
  assert.match(src,/SmartSpectraLogLevel.kNone/)
  assert.match(await readFile('server.mjs','utf8'),/stdio:\['ignore','ignore','ignore','ipc'\]/)
})
