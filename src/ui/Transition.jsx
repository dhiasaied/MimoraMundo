import { createContext, useCallback, useContext, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap, lenis, ScrollTrigger } from '../lib/scroll'
import { useApp } from '../lib/store'
import Mark from './Mark'

const Ctx = createContext(() => {})
export const useGo = () => useContext(Ctx)

// Page changes close like the tower's iris, then open again on the next room.
export function TransitionProvider({ children }) {
  const el = useRef(), busy = useRef(false), navigate = useNavigate(), { pathname } = useLocation()
  const go = useCallback((e, to) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0)) return
    e?.preventDefault()
    const [path, hash] = to.split('#'), target = path || '/'
    useApp.getState().set({ open: null })
    if (target === pathname) {
      lenis.scrollTo(hash ? 'bottom' : 0, { duration: 2.4 })
      return
    }
    if (busy.current) return
    busy.current = true
    const v = { r: 78 }, draw = () => el.current.style.setProperty('--r', `${v.r}vmax`)
    const d = useApp.getState().calm ? 0.35 : 0.7
    gsap.set(el.current, { visibility: 'visible' })
    draw()
    const open = () => {
      lenis.resize()
      ScrollTrigger.refresh()
      lenis.scrollTo(hash ? 'bottom' : 0, { immediate: true, force: true })
      gsap.to(v, { r: 78, duration: d + 0.2, delay: 0.35, ease: 'power2.inOut', onUpdate: draw, onComplete: () => { gsap.set(el.current, { visibility: 'hidden' }); busy.current = false } })
    }
    gsap.to(v, { r: 0, duration: d, ease: 'power2.inOut', onUpdate: draw, onComplete: () => { navigate(target); setTimeout(open, 120) } })
  }, [navigate, pathname])
  return <Ctx.Provider value={go}>{children}<div className="wipe" ref={el} aria-hidden="true"><Mark /></div></Ctx.Provider>
}
