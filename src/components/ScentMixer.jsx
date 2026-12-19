import {useRef,useState} from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { dispatchScentSpritz } from '../utils/scentEvents'
import {
  SCENT_NOTES, SCENT_WORLDS, worldIndex,
  getBlendTitle, worldBlend,
} from '../utils/scentTheme'
import './ScentMixer.css'

function drawWorld(remaining, current) {
    // Visit each miniature once before starting a fresh random cycle.
    if (!remaining.current.length) {
      remaining.current = SCENT_WORLDS.map((_,i) => i)
    }
    const options = remaining.current.filter(i => i !== current)
    const index = options[Math.floor(Math.random() * options.length)] ?? current
    remaining.current = remaining.current.filter(i => i !== index)
    return index
}

export default function ScentMixer({ values, onChange, onClose, previous, onSelect }) {
  const [copied,setCopied]=useState(null)
  const share=copied?.values===values ? copied.message : ''
  const {key,pair,slug,title,place}=SCENT_WORLDS[worldIndex(values)]
  function change(next){
    onChange(next,dragStart || values)
  }
  async function copy(){
    const u=new URL(location.href)
    u.searchParams.set('scent',SCENT_NOTES.map(n=>values[n.key]).join(','))
    u.hash='hero'
    try{await navigator.clipboard.writeText(u.href);setCopied({values,message:'복사했습니다'})}catch{setCopied({values,message:u.href})}
  }
  const reducedMotion = useReducedMotion()
  const [dragStart,start]=useState(null)
  const handleSlider = (key, val) => {
    change({ ...values, [key]: Number(val) })
  }

  const remaining = useRef([])
  function applyWorld(index) {
    onSelect(index)
    dispatchScentSpritz()
  }

  function handleRandom() {
    const index = drawWorld(remaining, worldIndex(values))
    change(worldBlend(index))
    dispatchScentSpritz()
  }

  const blendTitle = getBlendTitle(values)

  return (
    <motion.aside
      className="scent-mixer-panel"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
      aria-label="배경 조향실"
    >
      <div className="sm-header">
        <div>
          <span className="sm-eyebrow">ATELIER MIXER</span>
          <h3 className="sm-title">{blendTitle}</h3>
        </div>
        <button type="button" autoFocus className="sm-close" onClick={onClose} aria-label="조향실 닫기">
          ✕
        </button>
      </div>

      <p className="sm-desc">
        강한 향과 그 조합에 따라 추천 작품과 병 속 풍경이 달라집니다. 설정은 이 브라우저에 저장됩니다.
      </p>

      <div className="blend-info"><i/> {values[key]>0?<a href={'?project='+slug} target="_blank" rel="noopener" referrerPolicy="same-origin" >{place} · {title} ↗{pair && <small className="note-pair">{[key,pair].map(k=>SCENT_NOTES.find(n=>n.key===k).sub).join(" + ")}</small>}</a>:'중립 배경'}</div>
      <label className="world-picker">
        작품별 배합
        <select value={values[key] ? worldIndex(values) : ''} onChange={e=>applyWorld(Number(e.target.value))}>
          <option value="" disabled>작품 선택</option>
          {SCENT_WORLDS.map((w,i)=><option key={w.slug} value={i}>{i+1}. {w.title}</option>)}
        </select>
      </label>
      <div className="sm-sliders">
        {SCENT_NOTES.map((n) => (
          <label key={n.key} className="sm-row">
            <div className="sm-row-head">
              <span className="sm-note-name">
                {n.label} <small>{n.sub}</small>
              </span>
              <span className="sm-note-val">{values[n.key]}</span>
            </div>
            <input
              onPointerDown={()=>start(values)}
              onLostPointerCapture={()=>start(null)}
              onBlur={()=>start(null)}
              type="range"
              min="0"
              max="100"
              value={values[n.key]}
              onChange={(e) => handleSlider(n.key, e.target.value)}
              className="sm-range"
            />
          </label>
        ))}
      </div>

      <div className="sm-actions">
        <button type="button" className="sm-btn primary" onClick={handleRandom}>
          랜덤 배합
        </button>
      </div>
      <div className="sm-actions"><button className="sm-btn" disabled={!previous} onClick={()=>change(previous)}>이전 배합</button><button className="sm-btn" onClick={copy}>공유 링크 복사</button></div>
      {share.startsWith('http')?<input aria-label="공유 링크" readOnly onFocus={e=>e.target.select()} value={share}/>:<span role="status">{share}</span>}
    </motion.aside>
  )
}
