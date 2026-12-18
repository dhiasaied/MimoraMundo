import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { world } from '../lib/world'
import { useGo } from '../ui/Transition'
import Episodes from '../ui/Episodes'
import { CHANNEL } from '../data/videos'

export default function About() {
  const root = useRef(), go = useGo()
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { world.page = s.progress } })
      gsap.utils.toArray('.reveal').forEach((el) => gsap.fromTo(el, { opacity: 0, y: 50, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 82%', toggleActions: 'play none none reverse' } }))
    }, root)
    return () => { ctx.revert(); world.page = 0 }
  }, [])
  return (
    <main ref={root} className="about">
      <section className="about-hero"><h1><span>A world that</span><em>waits for you.</em></h1></section>
      <section className="about-block"><div className="card reveal">
        <h2>Why MimoraMundo</h2>
        <p>MimoraMundo is a safe and loving world of fun, educational videos for kids with autism. It helps autistic children and special needs families build confidence, creativity and calming routines, and learn through play.</p>
      </div></section>
      <section className="about-block right"><div className="card reveal">
        <h2>For kids, and for their grown-ups</h2>
        <p>Some videos are social stories and games to watch together. Others are for parents and caregivers: calm tips for hard moments, and visual schedules for everyday ones.</p>
        <dl className="nums"><div><dt>videos on the channel</dt><dd>104</dd></div><div><dt>subscribers</dt><dd>1.59K</dd></div></dl>
        <small>Counted on 17 December 2026</small>
      </div></section>
      <section className="about-block"><div className="card reveal"><h2>The longer episodes</h2><Episodes /></div></section>
      <section className="about-block right"><div className="card reveal">
        <img src="/posts/crew.webp" alt="The four toy friends of MimoraMundo floating together in front of a heart made of light" />
        <h2>Come and play</h2>
        <p>The leader, the painter and the dreamer are waiting in the playroom. One of seven hidden stars is in there too.</p>
        <div className="row"><a className="btn" href="/playroom" onClick={(e) => go(e, '/playroom')}>Open the playroom</a><a className="btn ghost" href={CHANNEL} target="_blank" rel="noreferrer">Visit the channel</a></div>
      </div></section>
    </main>
  )
}
