import {freshMs} from './public/engine.js'

// Breathing and pulse may arrive separately. Never reuse a previous session.
export function pair() {
  let b,p
  return (m,now)=>{
    if(!m) { b=p=undefined; return }
    const read=(a,prev)=>{
      if(!a?.length) return prev
      const {value}=a.at(-1)
      return Number.isFinite(value)&&value>0 ? {value,at:now} : undefined
    }
    b=read(m.breathing?.rate,b)
    p=read(m.cardio?.pulseRate,p)
    if(!b||!p) return
    const age=now-Math.min(b.at,p.at)
    if(age<freshMs) return {b:b.value,p:p.value,life:freshMs-age}
  }
}
