import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useApp } from './store'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export let lenis
export function startScroll() {
  lenis = new Lenis({ lerp: useApp.getState().calm ? 0.25 : 0.1, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  if (import.meta.env.DEV) window.__lenis = lenis
  return () => { gsap.ticker.remove(tick); lenis.destroy() }
}
