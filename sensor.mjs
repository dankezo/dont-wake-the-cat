import {SmartSpectraSDK, CameraSelection, MetricType, SmartSpectraLogLevel, decodeMetrics} from '@smartspectra/node-sdk'
import {pair} from './pair.mjs'
const join=pair()
let sdk,stopping=false,validation=0
function send(data){
  if(!stopping && process.connected) process.send(data,()=>{})
}
async function stop(){
  if(stopping) return
  stopping=true
  setTimeout(()=>process.exit(),2500).unref()
  try { await sdk?.stopAsync() } catch {}
  try { await sdk?.destroy() } catch {}
  process.exit()
}
function fail(n){
  send({error:Number.isInteger(n)&&n>0&&n<=14?n:8})
  setImmediate(stop)
}
process.on('disconnect',stop)
process.on('message',stop)
try {
  sdk=new SmartSpectraSDK({apiKey:process.env.PRESAGE_API_KEY.trim(),
    requestedMetrics:[MetricType.BREATHING_RATE,MetricType.PULSE_RATE],
    logLevel:SmartSpectraLogLevel.kNone,enableTelemetry:false})
  delete process.env.PRESAGE_API_KEY
  sdk.on('error',fail)
  sdk.on('validationStatus',code=>{
    if(validation===code) return
    validation=code
    join(null)
    send({guide:Number.isInteger(code)?code:10})
  })
  sdk.on('metrics',buf=>{
    if(validation) return
    try {
      const signal=join(decodeMetrics(buf),performance.now())
      if(signal) send(signal)
    } catch { fail(8) }
  })
  sdk.useCamera(CameraSelection.default)
  sdk.start()
} catch(e) { fail(e.code) }
