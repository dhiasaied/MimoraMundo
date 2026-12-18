// Soft synthesised sound, created only after the visitor turns it on (or taps the xylophone).
let ctx, master, pad
function boot() {
  if (ctx) { ctx.resume(); return }
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination)
}
export function setPad(on) {
  if (!on && !ctx) return
  boot()
  if (on && !pad) {
    pad = ctx.createGain(); pad.gain.value = 0
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620
    lp.connect(pad); pad.connect(master)
    for (const [f, g] of [[130.8, 0.3], [196, 0.2], [261.6, 0.14], [329.6, 0.08]]) {
      for (const d of [-3, 3]) {
        const o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain()
        o.type = 'triangle'; o.frequency.value = f; o.detune.value = d; a.gain.value = g * 0.3
        l.frequency.value = 0.05 + Math.random() * 0.07; lg.gain.value = g * 0.14
        l.connect(lg); lg.connect(a.gain); o.connect(a); a.connect(lp); o.start(); l.start()
      }
    }
  }
  pad?.gain.setTargetAtTime(on ? 0.4 : 0, ctx.currentTime, 0.9)
}
export function note(i) {
  boot()
  const f = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3][i % 8] * 2
  const t = ctx.currentTime
  for (const [m, g, d] of [[1, 0.32, 0.9], [3.98, 0.07, 0.25]]) {
    const o = ctx.createOscillator(), a = ctx.createGain()
    o.frequency.value = f * m
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.005); a.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(a); a.connect(master); o.start(t); o.stop(t + d + 0.05)
  }
}
