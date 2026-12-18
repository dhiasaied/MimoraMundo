import { SUBSCRIBE, CHANNEL } from '../data/videos'
import { lenis } from '../lib/scroll'

export default function Finale({ className = 'finale' }) {
  return (
    <div className={className}>
      <h2><span>Small steps?</span><em>We take them</em><em>together.</em></h2>
      <p>New gentle videos for kids with autism and the people who love them.</p>
      <div className="row">
        <a className="btn red" href={SUBSCRIBE} target="_blank" rel="noreferrer">Subscribe on YouTube</a>
        <a className="btn ghost" href={`${CHANNEL}/videos`} target="_blank" rel="noreferrer">See every video</a>
      </div>
      <button className="totop" onClick={() => lenis.scrollTo(0, { duration: 3 })}>Back to the top</button>
    </div>
  )
}
