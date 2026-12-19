import {useEffect,useRef,useState} from 'react'
import {useReducedMotion} from 'framer-motion'
import {PROJECT_PAGES} from '../data/projectPages'
import {SCENT_WORLDS,worldIndex} from '../utils/scentTheme'

export default function Showcase({values,onSelect}){
  const index=worldIndex(values)
  const select=offset=>onSelect((index+offset+SCENT_WORLDS.length)%SCENT_WORLDS.length)
  const ref=useRef(null)
  const viewer=useRef(null)
  const reduce=useReducedMotion()
  const [mount,setMount]=useState(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    let cancelled=false
    import('../utils/flacon').then(module=>{
      if(!cancelled) setMount(()=>module.mount)
    }).catch(()=>{if(!cancelled)setFailed(true)})
    return ()=>{cancelled=true}
  },[])
  useEffect(()=>{
    if(!mount || failed)return
    let instance
    const canvas=ref.current
    const lost=()=>setFailed(true)
    canvas.addEventListener('webglcontextlost',lost)
    try{
      instance=mount(canvas,reduce)
      if(!instance)lost()
      else viewer.current=(index,values)=>{
        try{instance.update(index,values)}
        catch{lost()}
      }
    }catch{lost()}
    return ()=>{
      canvas.removeEventListener('webglcontextlost',lost)
      instance?.dispose()
      viewer.current=null
    }
  },[mount,reduce,failed])
  useEffect(()=>{
    viewer.current?.(index,values)
  },[index,values,mount,reduce])
  const {slug,title,tone,place}=SCENT_WORLDS[index]
 const thumb=PROJECT_PAGES[slug]?.card.thumbnail||import.meta.env.BASE_URL+'images/projectf_daily.jpg'
 return <div className="showcase" style={{'--tone':tone}}>
   <button className="vessel" aria-label="향수병으로 조향실 열기" aria-describedby="vessel-help" onClick={()=>window.dispatchEvent(new Event('atelier'))}>
     <canvas ref={ref}/>{failed && <span style={{backgroundImage:'linear-gradient(0deg,#19110966,transparent),url('+thumb+')'}}/>}
   </button>
   <div id="vessel-help"><b>{place}</b><span>드래그로 자유 회전 · Home으로 정면</span></div>
   <div className="reel"><button aria-label="이전 작품" onClick={()=>select(-1)}>←</button>
   <a aria-live="polite" href={'?project='+slug} target="_blank" rel="noopener" referrerPolicy="same-origin" ><small>0{index+1} / 0{SCENT_WORLDS.length}</small>{title} ↗</a>
   <button aria-label="다음 작품" onClick={()=>select(1)}>→</button></div>

 </div>
}
