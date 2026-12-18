import { forwardRef, useRef, useState } from 'react'
import { LENGTH, levels } from '../data/story'
import { lenis } from '../lib/scroll'
import { useApp } from '../lib/store'

const jump = (t) => lenis.scrollTo((t / LENGTH) * lenis.limit, { duration: useApp.getState().calm ? 1 : 2.4 })

// Where you are in the tower: a counter on the left, a stack of floors on the right.
export default forwardRef(function LevelStack(_, pct) {
  const level = useApp((s) => s.level), [open, setOpen] = useState(false), touch = useRef(false)
  // the floors overlap while stacked, so on a touch screen the first tap fans them out and the second one chooses
  const guard = (e) => {
    if (touch.current && !open) { e.stopPropagation(); setOpen(true); setTimeout(() => setOpen(false), 5000) } else setOpen(false)
  }
  return (
    <>
      <div className="hud left">
        <b><span ref={pct}>000</span><small>%</small></b>
        {levels[level + 1] && <button onClick={() => jump(levels[level + 1].to)}>Next: {levels[level + 1].name}</button>}
      </div>
      <div className="hud right">
        <div className="where"><b>{level + 1}<small>/6</small></b><span>{levels[level].name}</span></div>
        <ol className={`stack ${open ? 'open' : ''}`} onPointerDown={(e) => { touch.current = e.pointerType === 'touch' }} onClickCapture={guard}>
          {levels.map((l, i) => (
            <li key={l.id} style={{ '--i': i, zIndex: 6 - i }}>
              <button aria-current={i === level ? 'step' : undefined} aria-label={`Go to ${l.name}`} onClick={() => jump(l.to)}><i /><span>{l.name}</span></button>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
})
