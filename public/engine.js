export const freshMs = 4500
export const levelLimit = s => Math.max(13, 17 - s.fish)
export const initial = () => ({fish:0, strikes:0, stealth:0, stir:0, hold:0, result:'', state:'waiting'})

export function step(s, input, dt) {
  if (s.result) return
  if (!input || ![input.b,input.p].every(n=>Number.isFinite(n)&&n>0)) {
    s.state='waiting'
    return
  }
  if (s.hold>0) { s.hold-=dt; return }
  const over = Math.max(input.b-levelLimit(s),(input.p-92)/3)
  if (over<=0) {
    s.state='quiet'
    s.stealth+=dt*(8.1-s.fish*0.9)
    s.stir=Math.max(0,s.stir-dt*26)
    if(s.stealth>=100) {
      s.stealth=s.stir=0
      s.fish++
      s.state='caught'
      s.hold=1.5
      if(s.fish===5) s.result='won'
      return 'fish'
    }
  } else {
    s.state='danger'
    s.stealth=Math.max(0,s.stealth-dt*6)
    s.stir+=dt*(over>=3?46:28)
    if(s.stir>=100) {
      s.stir=s.stealth=0
      s.strikes++
      s.hold=1.7
      s.state='awake'
      if(s.strikes===3) s.result='lost'
      return 'wake'
    }
  }
}
export function synthetic(t, fast) {
  return fast ? {b:23+2*Math.sin(t*1.9),p:96+4*Math.sin(t)} :
    {b:11+Math.sin(t*.8),p:67+3*Math.sin(t*.65)}
}
