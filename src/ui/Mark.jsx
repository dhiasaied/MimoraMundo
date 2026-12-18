export const MARK = 'M-.88 .6V-.1A.52 .52 0 0 1 0 -.475A.52 .52 0 0 1 .88 -.1V.6H.56V-.1A.2 .2 0 0 0 .16 -.1V.6H-.16V-.1A.2 .2 0 0 0 -.56 -.1V.6Z'
export default function Mark({ className }) {
  return (
    <svg className={className} viewBox="-1 -1.12 2 1.8" aria-hidden="true">
      <path d={MARK} fill="currentColor" /><circle cx="0" cy="-.86" r=".2" fill="currentColor" />
    </svg>
  )
}
