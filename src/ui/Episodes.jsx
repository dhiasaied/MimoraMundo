import { episodes } from '../data/videos'
export default function Episodes() {
  return (
    <ul className="eps">
      {episodes.map((e) => <li key={e.n}><a href={e.url} target="_blank" rel="noreferrer"><b>{e.n}</b><span>{e.title}</span><i>{e.length}</i></a></li>)}
    </ul>
  )
}
