import {draw} from './art.js'
import {initial,step,levelLimit,synthetic,freshMs} from './engine.js'
const $=id=>document.getElementById(id)
const text=(id,v)=>{if($(id).textContent!==String(v)) $(id).textContent=v}
let scene='home',live=false,fast=false,s=initial(),fx={age:5},stream,reading,until=0
let guide='',clock=0,previous=performance.now(),nextHUD=0,sound=true,audio
let range,firstFrame,frames=0
const instructions={
  1:'Face the camera',2:'Only one person in view',3:'Center your face',4:'Adjust your distance',
  5:'Add more light',6:'Reduce glare',7:'Show your shoulders',10:'Camera adjusting',
  11:'Close other camera apps',12:'Keep still',13:'Move back a little',14:'Move a little closer',
  15:'Move down a little',16:'Move up a little',17:'Look straight ahead'
}
const problems={
  key:['Camera mode needs a key','Add PRESAGE_API_KEY to the local .env file and restart. Simulation works now.'],
  busy:['Camera in use','Stop the other game session, then try again.'],
  timeout:['No recent readings','Check light, framing and your connection. Start again when ready.'],
  limit:['Session ended','The camera stops automatically after 15 minutes.'],
  network:['Connection lost','Check the local server and network, then retry. Simulation works on this page.'],
  hidden:['Camera stopped','Leaving this tab ends camera play for privacy. Start again when ready.'],
  2:['Key rejected','Check your Presage key and restart the local server.'],
  3:['SDK setup failed','Check your SDK installation and metric access.'],
  4:['Usage limit reached','Use simulation for this session.'],
  7:['Camera unavailable','Close other camera apps and allow camera access for desktop apps in Windows.'],
  13:['Metric access unavailable','This key needs access to breathing and pulse. Check your Presage account.'],
  14:['Camera too slow','Close other camera apps and try better lighting.']
}
problems[5]=problems[6]=problems.network
function music(notes){
  if(!sound||!window.AudioContext) return
  try {
    audio??=new AudioContext()
    audio.resume().catch(()=>{})
    notes.forEach((note,i)=>{
      const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.105
      o.type='sine';o.frequency.value=note;v.gain.setValueAtTime(.0001,t)
      v.gain.exponentialRampToValueAtTime(.074,t+.014)
      v.gain.exponentialRampToValueAtTime(.0001,t+.32)
      o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.34)
    })
  } catch {}
}
function screen(target){
  scene=target
  for(const id of ['home','consent','problem','play'])$(id).hidden=id!==scene
  $('ending').hidden=true
  if(target!=='play'){
    s=initial();fx={age:5};live=false;reading=range=null
    text('mode','MIDNIGHT HEIST');text('source','Camera off')
  }
  hud()
}
function stop(){
  stream?.abort()
  stream=null
  until=0
}
function fail(code){
  stop()
  const [head,body]=problems[code]||['Sensor interrupted','Restart the local game and check the SDK.']
  text('errorTitle',head);text('errorText',body)
  screen('problem')
}
function profile(value){
  fast=value
  $('steady').setAttribute('aria-pressed',!fast)
  $('fast').setAttribute('aria-pressed',fast)
}
function begin(useCamera){
  stop()
  live=useCamera;reading=range=null;guide='Finding both signals…'
  s=initial();fx={age:5};profile(false)
  $('again').hidden=true
  $('steady').hidden=$('fast').hidden=live
  text('quit',live?'Stop camera':'Exit')
  text('mode',live?'LIVE · PRESAGE':'SIMULATION')
  music([392,523.25]);screen('play')
  if(live){if(document.hidden)return fail('hidden');stream=new AbortController();camera(stream)}
}
async function camera(session){
  try{
    const res=await fetch('/api/live',{method:'POST',headers:{'X-Cat-Consent':'camera'},signal:session.signal})
    if(!res.ok){
      const info=await res.json()
      if(stream===session) fail(info.error)
      return
    }
    const reader=res.body.pipeThrough(new TextDecoderStream()).getReader()
    let rest=''
    while(stream===session){
      const {done,value}=await reader.read()
      if(stream!==session) return
      if(done) break
      const lines=(rest+value).split('\n')
      rest=lines.pop()
      for(const line of lines){
        const data=JSON.parse(line)
        if(data.error) return fail(data.error)
        if('guide' in data){
          reading=null;guide=instructions[data.guide]||'Finding both signals…'
        }else if(data.life>0&&data.b>0&&data.p>0){
          reading=data;until=performance.now()+Math.min(data.life,freshMs)
          range??={lo:data.b,hi:data.b,min:data.p,max:data.p}
          range.lo=Math.min(range.lo,data.b);range.hi=Math.max(range.hi,data.b)
          range.min=Math.min(range.min,data.p);range.max=Math.max(range.max,data.p)
          guide='Signal paused · hold still'
        }
      }
    }
  } catch {}
  if(stream===session) fail('network')
}
function hud(){
  text('bag',s.fish+' / 5 FISH')
  text('alarm',s.strikes+' / 3 STRIKES')
  if(scene!=='play') return
  const waiting=live&&!reading&&!s.result
  text('breathing',reading?reading.b.toFixed(1):'—')
  text('pulse',reading?Math.round(reading.p):'—')
  text('source',live?(s.result?'Camera off':reading?'Camera on · Stop anytime':'Waiting for signals'):'Synthetic signals · Camera off')
  ;['stealth','stir'].forEach((k,i)=>{
    document.querySelectorAll('progress')[i].value=s[k]
    text(i?'danger':'quiet',Math.floor(s[k])+'%')
  })
  const messages={waiting:'Getting ready',quiet:'Quiet paws…',danger:'The cat is stirring!',caught:'Fish stolen!',awake:'Cat startled!'}
  text('status',s.result?'Round complete':waiting?guide:messages[s.state])
  text('goal',s.result?(range?'Live range · '+range.lo.toFixed(1)+'–'+range.hi.toFixed(1)+'/min · '+Math.round(range.min)+'–'+Math.round(range.max)+' bpm':'Synthetic signals only'):
    waiting?'Scoring paused until both readings arrive.':'Level '+(s.fish+1)+' · Stay at or below '+levelLimit(s)+'/min and 92 bpm')
}
function finish(){
  stop()
  text('outcome',s.result==='won'?'Clean getaway!':'Caught!')
  text('recap',s.fish+' fish · '+s.strikes+' strikes')
  $('ending').hidden=false;$('steady').hidden=$('fast').hidden=true
  $('again').hidden=false;text('quit','Exit');hud()
}
function animate(now){
  const dt=Math.max(0,Math.min(.08,(now-previous)*.001));previous=now
  if(!document.hidden){
    clock+=dt;fx.age+=dt
    if(scene==='play'&&!s.result){
      if(!live)reading=synthetic(clock,fast)
      else if(now>until)reading=null
      const type=step(s,reading,dt)
      if(type){
        fx={type,age:0}
        music(type==='fish'?(s.result?[523,659,784,1047,1319]:[659,880,1047]):[392,294,196])
        if(s.result) finish()
      }
      if(now>nextHUD){hud();nextHUD=now+100}
    }
    draw(clock,s,fx)
    firstFrame??=now
    if(now-firstFrame>=2000){
      $('night').title=Math.round(frames*1000/(now-firstFrame))+' fps · last 2 seconds'
      frames=0;firstFrame=now
    }
    frames++
  }
  requestAnimationFrame(animate)
}
$('camera').onclick=()=>screen('consent')
$('agree').onclick=()=>begin(true)
$('demo').onclick=$('fallback').onclick=()=>begin(false)
$('steady').onclick=()=>{profile(false);music([523])}
$('fast').onclick=()=>{profile(true);music([294])}
$('again').onclick=()=>live?screen('consent'):begin(false)
$('quit').onclick=()=>{stop();screen('home')}
document.querySelectorAll('.back').forEach(btn=>btn.onclick=()=>screen('home'))
$('sound').onclick=()=>{
  sound=!sound
  $('sound').classList.toggle('off',!sound)
  $('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
  if(sound)music([659,784])
  else audio?.suspend().catch(()=>{})
}
$('full').onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch {text('source','Use F11 for full screen')}
}
document.onfullscreenchange=()=> $('full').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
document.addEventListener('visibilitychange',()=>{
  firstFrame=undefined;frames=0
  if(document.hidden&&stream)fail('hidden')
})
window.addEventListener('pagehide',stop)
window.addEventListener('offline',()=>{if(stream)fail('network')})
requestAnimationFrame(animate)
