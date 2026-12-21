import http from 'node:http'
import {fork} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
const files={'/':'index.html','/art.js':'art.js','/engine.js':'engine.js','/app.js':'app.js','/style.css':'style.css'}
const types={html:'text/html',js:'text/javascript',css:'text/css'}
function startSensor(){
  return fork(new URL('./sensor.mjs',import.meta.url),[],{
    execArgv:[],stdio:['ignore','ignore','ignore','ipc'],windowsHide:true
  })
}
export function createGame({launch=startSensor,configured=!!process.env.PRESAGE_API_KEY?.trim(),timeout=45000}={}){
  let busy=false
  return http.createServer(async (req,res)=>{
    const host=req.headers.host
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'")
    res.setHeader('Permissions-Policy','camera=(), microphone=()')
    function json(status,data) {
      res.writeHead(status,{'Content-Type':'application/json'})
      res.end(JSON.stringify(data))
    }
    if(!['127.0.0.1','localhost'].some(h=>host===h+':'+req.socket.localPort)) return json(403,{})
    if(req.method==='GET'){
      if(req.url==='/api/status') return json(200,{configured,busy})
      if(!Object.hasOwn(files,req.url)) return json(404,{})
      const file=files[req.url]
      try {
        const data=await readFile(new URL('./public/'+file,import.meta.url))
        res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8'})
        return res.end(data)
      } catch {return json(404,{})}
    }
    if(req.url!=='/api/live'||req.method!=='POST'||req.headers.origin!=='http://'+host||
      req.headers['x-cat-consent']!=='camera') return json(403,{})
    if(!configured) return json(503,{error:'key'})
    if(busy) return json(409,{error:'busy'})
    let child
    try { child=launch() } catch {return json(503,{error:8})}
    busy=true
    res.writeHead(200,{'Content-Type':'application/x-ndjson'})
    res.flushHeaders()
    let watch,kill,exited=false
    function finish(error){
      if(!res.writableEnded&&!res.destroyed) res.end(JSON.stringify({error})+'\n')
    }
    function arm(){clearTimeout(watch);watch=setTimeout(()=>finish('timeout'),timeout)}
    arm()
    const max=setTimeout(()=>finish('limit'),15*60*1000)
    res.on('close',()=>{
      clearTimeout(watch); clearTimeout(max)
      if(!exited){
        kill=setTimeout(()=>child.kill(),3500)
        if(child.connected) child.send('stop',()=>{})
      }
    })
    child.once('exit',()=>{exited=true;busy=false;clearTimeout(kill);finish(7)})
    child.on('error',()=>{if(!child.pid) busy=false;finish(8)})
    child.on('message',m=>{
      if(res.destroyed||res.writableEnded) return
      if(m.error) return finish(m.error)
      if(m.life) arm()
      res.write(JSON.stringify(m)+'\n')
    })
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT||4173)
  createGame().listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port))
}
