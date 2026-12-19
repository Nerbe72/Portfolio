import './ProjectBackdrop.css'

const EMBERS = [
  { left: '8%', size: 3, dur: '11s', delay: '0s' },
  { left: '19%', size: 2, dur: '14s', delay: '-3s' },
  { left: '31%', size: 4, dur: '12s', delay: '-7s' },
  { left: '46%', size: 2.5, dur: '15s', delay: '-2s' },
  { left: '58%', size: 3.5, dur: '10.5s', delay: '-5s' },
  { left: '72%', size: 2, dur: '13s', delay: '-9s' },
  { left: '84%', size: 3, dur: '11.5s', delay: '-4s' },
  { left: '93%', size: 2.5, dur: '16s', delay: '-6s' },
]

const SPORES = [
  { left: '10%', top: '18%', size: 4, dur: '13s', delay: '0s' },
  { left: '24%', top: '62%', size: 3, dur: '17s', delay: '-4s' },
  { left: '38%', top: '34%', size: 5, dur: '15s', delay: '-8s' },
  { left: '55%', top: '76%', size: 3, dur: '14s', delay: '-2s' },
  { left: '68%', top: '24%', size: 4, dur: '16s', delay: '-6s' },
  { left: '80%', top: '52%', size: 3.5, dur: '12s', delay: '-10s' },
  { left: '91%', top: '30%', size: 4.5, dur: '18s', delay: '-3s' },
]

export default function ProjectBackdrop({ theme }) {
  return (
    <div className={`pb-layer pb-${theme}`} aria-hidden="true">
      {/* Haru (ProjectF): Morning window sunbeam + subtle journal lines */}
      {theme === 'haru' && (
        <>
          <div className="pb-haru-sunbeam" />
          <div className="pb-haru-lines" />
          <svg className="pb-corner-art pb-haru-botanical" viewBox="0 0 260 260" fill="none">
            <path d="M240 240 C190 190, 165 130, 150 40" stroke="currentColor" strokeWidth="1.2" />
            <path d="M185 170 C150 165, 128 148, 118 122 C145 126, 170 144, 185 170 Z" stroke="currentColor" strokeWidth="1" />
            <path d="M168 122 C196 108, 214 86, 220 58 C194 68, 176 92, 168 122 Z" stroke="currentColor" strokeWidth="1" />
            <path d="M158 84 C132 76, 112 60, 102 36 C128 42, 148 58, 158 84 Z" stroke="currentColor" strokeWidth="1" />
          </svg>
        </>
      )}

      {/* Knight Ascendant 2: Rising bonfire embers + warm hearth glow */}
      {theme === 'soulslike' && (
        <>
          <div className="pb-hearth-glow" />
          {EMBERS.map((e, i) => (
            <span
              key={i}
              className="pb-ember"
              style={{
                left: e.left,
                width: `${e.size}px`,
                height: `${e.size}px`,
                animationDuration: e.dur,
                animationDelay: e.delay,
              }}
            />
          ))}
        </>
      )}

      {/* Dice Knight: Isometric board lattice + subtle die pips */}
      {theme === 'tabletop' && (
        <>
          <div className="pb-iso-grid" />
          <svg className="pb-corner-art pb-dice-art" viewBox="0 0 220 220" fill="none">
            <rect x="46" y="46" width="128" height="128" rx="22" transform="rotate(14 110 110)" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="88" cy="86" r="6" fill="currentColor" />
            <circle cx="136" cy="96" r="6" fill="currentColor" />
            <circle cx="110" cy="110" r="6" fill="currentColor" />
            <circle cx="84" cy="124" r="6" fill="currentColor" />
            <circle cx="132" cy="134" r="6" fill="currentColor" />
          </svg>
        </>
      )}

      {/* Non-Euclidean: Concentric portal rings & latitude/longitude planet */}
      {theme === 'noneuc' && (
        <>
          <div className="pb-blueprint-grid" />
          <svg className="pb-portal-rings" viewBox="0 0 520 520" fill="none">
            <circle cx="260" cy="260" r="210" stroke="currentColor" strokeWidth="0.9" strokeDasharray="6 8" />
            <circle cx="260" cy="260" r="158" stroke="currentColor" strokeWidth="1" />
            <ellipse cx="260" cy="260" rx="158" ry="62" stroke="currentColor" strokeWidth="0.8" />
            <ellipse cx="260" cy="260" rx="62" ry="158" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="260" cy="260" r="92" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 6" />
          </svg>
        </>
      )}

      {/* Procedural Gen: Cartographer's dungeon grid + compass/A* path trace */}
      {theme === 'pcg' && (
        <>
          <div className="pb-cartography-grid" />
          <svg className="pb-corner-art pb-pcg-path" viewBox="0 0 320 320" fill="none">
            <rect x="30" y="40" width="70" height="70" stroke="currentColor" strokeWidth="1.1" />
            <rect x="180" y="90" width="96" height="68" stroke="currentColor" strokeWidth="1.1" />
            <rect x="100" y="210" width="84" height="64" stroke="currentColor" strokeWidth="1.1" />
            <path d="M65 110 V175 H142 V210 M184 242 H228 V158" stroke="currentColor" strokeWidth="1.3" strokeDasharray="5 5" />
            <circle cx="65" cy="75" r="4" fill="currentColor" />
            <circle cx="228" cy="124" r="4" fill="currentColor" />
          </svg>
        </>
      )}

      {/* CrystalMatch: Faceted diamond lattice + soft prism sheen */}
      {theme === 'crystal' && (
        <>
          <div className="pb-crystal-facets" />
          <svg className="pb-corner-art pb-crystal-gem" viewBox="0 0 240 240" fill="none">
            <polygon points="120,24 202,96 120,216 38,96" stroke="currentColor" strokeWidth="1.2" />
            <polyline points="38,96 120,118 202,96" stroke="currentColor" strokeWidth="0.9" />
            <line x1="120" y1="24" x2="120" y2="216" stroke="currentColor" strokeWidth="0.9" />
            <polygon points="120,56 164,96 120,168 76,96" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
          </svg>
        </>
      )}

      {/* HollowKnight: Drifting pale soul spores in cavern mist */}
      {theme === 'hollow' && (
        <>
          <div className="pb-cavern-mist" />
          {SPORES.map((s, i) => (
            <span
              key={i}
              className="pb-spore"
              style={{
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animationDuration: s.dur,
                animationDelay: s.delay,
              }}
            />
          ))}
        </>
      )}

      {/* Rhythm Thief R: Subtle Parisian musical stave & antique emblem */}
      {theme === 'paris' && (
        <>
          <div className="pb-paris-staves" />
          <svg className="pb-corner-art pb-paris-emblem" viewBox="0 0 260 260" fill="none">
            <circle cx="130" cy="130" r="96" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="130" cy="130" r="78" stroke="currentColor" strokeWidth="0.8" />
            <path d="M142 74 V154 C142 164 131 172 119 170 C108 168 102 159 106 150 C110 142 124 140 134 145 V86 L176 74 V136 C176 146 165 154 153 152" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </>
      )}
    </div>
  )
}
