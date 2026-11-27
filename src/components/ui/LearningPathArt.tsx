import { useId } from 'react'
const nodes = [[60, 340], [150, 290], [240, 230], [330, 160], [420, 90]]
/** The "learning path rising through five stages" illustration, shared by the About section and the sign-in aside. */
export default function LearningPathArt({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 480 420" role="img" aria-label="Illustration of a learning path rising through five stages" className={`h-auto w-full ${className}`}>
      <defs><pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="var(--line)" /></pattern></defs>
      <rect x="1" y="1" width="478" height="418" rx="28" fill="var(--card)" stroke="var(--line)" />
      <rect x="1" y="1" width="478" height="418" rx="28" fill={`url(#${id})`} />
      <path d="M60 340 Q105 340 150 290 T240 230 T330 160 T420 90" fill="none" stroke="var(--line)" strokeWidth="10" strokeLinecap="round" />
      <path d="M60 340 Q105 340 150 290 T240 230 T330 160 T420 90" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" className="draw" />
      {nodes.map(([x, y], i) => (<g key={i}>{i === 4 && <circle cx={x} cy={y} r="26" fill="var(--accent)" opacity=".25" />}<circle cx={x} cy={y} r="15" fill="var(--card)" stroke="var(--brand)" strokeWidth="3" />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--brand)">{i + 1}</text></g>))}
    </svg>)
}
