import { gsap, ScrollTrigger } from '../lib/scroll'
import { heroCam, world } from '../lib/world'
import { LENGTH, OUT, SPIN, captions, friendAngle, levels, screenAngle, screenTime, team, teamTime, themes, themeTime } from '../data/story'
import { videos } from '../data/videos'
import { useApp } from '../lib/store'

// Builds the one scrubbed timeline behind the home page: camera moves plus on-screen words.
export function buildStory(root, onTick) {
  const rig = world.rig, A0 = screenAngle(0)
  Object.assign(rig, heroCam)
  Object.assign(world, { fade: 0, iris: 0, logo: 1, screens: 0, t: 0 })
  const fadeEl = root.querySelector('.story-fade')

  const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' }, paused: true })
  const cam = (at, duration, to, ease = 'sine.inOut') => tl.to(rig, { ...to, duration, ease }, at)

  // 1. down past the boy, into the dark
  cam(0, 1.5, { y: 60.75, ly: 60.6, r: -3.7 }, 'sine.in')
  tl.to(world, { fade: 0.9, duration: 0.6 }, 0.95).to(world, { fade: 1, duration: 0.2 }, 3.2)
  // 2. look up from inside the tower while the iris opens
  // the camera rises towards the portal while the view turns into place
  tl.set(rig, { r: -2.4, a: A0 - 0.75, y: 4.5, lr: 0, la: A0 - 0.75, ly: 20, fov: 64, hf: 46 }, 3.41)
  cam(3.45, 1.55, { a: A0, la: A0, y: 10.5, r: -1.6, fov: 56, hf: 38 }, 'power2.out')
  tl.to(world, { fade: 0, duration: 0.35 }, 3.45)
  tl.to(world, { iris: 1, duration: 1.1, ease: 'power2.inOut' }, 3.7)
  // 3. tilt down to the globe
  cam(5.05, 0.95, { r: -9.2, y: 3.75, ly: 2.5, fov: 46, hf: 33 })
  // 4. lift off to the posters
  tl.to(world, { logo: 0, duration: 0.35 }, 6.55)
  cam(6.6, 1.2, { r: -2.2, y: 6.5, lr: 10, ly: 6.75, fov: 45, hf: 37 })
  tl.to(world, { screens: 1, duration: 0.75, ease: 'none' }, 7)
  for (let i = 1; i < videos.length; i++) cam(screenTime(i) - 0.56, 0.5, { a: screenAngle(i), la: screenAngle(i) }, 'power2.inOut')
  // 5. up to the gallery, one friend per theme
  cam(12.65, 1, { r: 4.2, y: 13.95, lr: 9.6, ly: 13.75, a: friendAngle(0), la: friendAngle(0), side: -0.2, fov: 40, hf: 24, drop: 0.75 })
  themes.forEach((m, i) => i && cam(themeTime(i) - 0.45, 0.4, { a: friendAngle(m.k), la: friendAngle(m.k) }))
  // 6. the four friends
  cam(16.95, 0.9, { r: 4.9, y: 14, ly: 13.85, a: friendAngle(team[0].k), la: friendAngle(team[0].k), side: -0.17 })
  team.forEach((m, i) => i && cam(teamTime(i) - 0.46, 0.42, { a: friendAngle(m.k), la: friendAngle(m.k) }))
  // 7. out through the roof
  cam(OUT, 0.75, { y: 17.4, ly: 60, lr: 2, r: 3, fov: 50 }, 'power1.in')
  tl.to(world, { fade: 1, duration: 0.22 }, OUT + 0.55)
  tl.set(rig, { r: -12, a: A0, y: 120, lr: 0, la: A0, ly: 120, fov: 55, hf: 30, side: 0, drop: 0 }, OUT + 0.8)
  tl.to(world, { fade: 0, duration: 0.35 }, OUT + 0.85)

  // words
  const show = (els, at, out, d = 0.32) => {
    tl.fromTo(els, { autoAlpha: 0, y: 46, filter: 'blur(14px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: d, stagger: 0.05, ease: 'power2.out' }, at - d - 0.08)
    if (out) tl.to(els, { autoAlpha: 0, y: -40, filter: 'blur(14px)', duration: 0.26, stagger: 0.03, ease: 'power2.in' }, out)
  }
  const q = (s) => root.querySelectorAll(s)
  tl.to(q('.hero-note'), { autoAlpha: 0, duration: 0.25 }, 0.12)
  captions.forEach((c) => show(q(`[data-cap="${c.id}"] > *`), c.at, c.out))
  show(q('.hold > *'), 6.05, 6.5, 0.2)
  show(q('.poster-bar > *'), SPIN.start - 0.1, 12.55, 0.2)
  themes.forEach((_, i) => show(q(`[data-theme="${i}"] > *`), themeTime(i), i < themes.length - 1 ? themeTime(i + 1) - 0.5 : 16.85, 0.18))
  team.forEach((_, i) => show(q(`[data-team="${i}"] > *`), teamTime(i), i < team.length - 1 ? teamTime(i + 1) - 0.5 : OUT + 0.05, 0.2))
  show(q('.finale > *'), OUT + 1.6, 0, 0.35)
  tl.to({}, { duration: 0.001 }, LENGTH - 0.001)

  const derive = () => {
    const t = (world.t = tl.time()), s = useApp.getState()
    let level = 0
    levels.forEach((l, i) => { if (t >= l.from) level = i })
    const screen = Math.min(5, Math.max(0, Math.round((t - SPIN.start + 0.12) / SPIN.each)))
    const inSpin = t > 7.7 && t < 12.7, inDome = t > 5.75 && t < 6.6
    if (level !== s.level || screen !== s.screen || inSpin !== s.inSpin || inDome !== s.inDome) s.set({ level, screen, inSpin, inDome })
    if (!inDome) { world.holding = false; if (s.domeOpen && (t > 7.6 || t < 5)) s.set({ domeOpen: false }) }
    fadeEl.style.opacity = world.fade
    onTick(t / LENGTH)
  }
  tl.eventCallback('onUpdate', derive)
  const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl })
  derive()
  return () => { st.kill(); tl.kill() }
}
